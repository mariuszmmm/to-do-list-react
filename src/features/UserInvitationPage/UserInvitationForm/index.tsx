import { SubmitEventHandler, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useValidation } from "../../../hooks/validation/useValidation";
import { useAppDispatch } from "../../../hooks/redux/redux";
import { Form } from "../../../common/Form";
import { Input } from "../../../common/Input";
import { Info } from "../../../common/Info";
import { FormButton } from "../../../common/FormButton";
import { InputWrapper } from "../../../common/InputWrapper";
import { InputButton } from "../../../common/InputButton";
import { EyeIcon, EyeSlashIcon } from "../../../common/icons";
import { auth } from "../../../api/auth";
import {
  clearSessionStorage,
  getInviteTokenFromSessionStorage,
} from "../../../utils/storage/sessionStorage";
import { openModal } from "../../../Modal/modalSlice";
import { useTranslation } from "react-i18next";
import { RecoveryStatus } from "../../../types";

interface Props {
  setStatus: (status: RecoveryStatus) => void;
  setInvitedEmail: (email: string | null) => void;
}

export const UserInvitationForm = ({ setStatus, setInvitedEmail }: Props) => {
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<string>("");
  const { t } = useTranslation("translation", {
    keyPrefix: "accountPage",
  });
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const passwordInputRef = useRef<HTMLInputElement>(null);
  const { passwordValidation } = useValidation({
    password,
    passwordInputRef,
    message,
    setMessage,
  });

  const onFormSubmit: SubmitEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();

    if (!passwordValidation()) return;
    try {
      dispatch(
        openModal({
          title: { key: "modal.userInvitation.title" },
          message: { key: "modal.userInvitation.message.loading" },
          type: "loading",
        }),
      );

      const token = getInviteTokenFromSessionStorage();
      if (!token) throw new Error("No token");

      const user = await auth.acceptInvite(token, password, true);
      setInvitedEmail(user.email);

      dispatch(
        openModal({
          title: { key: "modal.userInvitation.title" },
          message: {
            key: "modal.userInvitation.message.success",
            values: { email: user.email },
          },
          type: "success",
        }),
      );
      setPassword("");
      setStatus("accountRecovered");
      clearSessionStorage();
      navigate("/");
    } catch (error) {
      dispatch(
        openModal({
          title: { key: "modal.userInvitation.title" },
          message: { key: "modal.userInvitation.message.error.default" },
          type: "error",
        }),
      );
      setStatus("linkExpired");
      clearSessionStorage();
    }
  };

  return (
    <>
      <Form $singleInput onSubmit={onFormSubmit}>
        <InputWrapper>
          <Input
            value={password}
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder={t("form.inputPlaceholders.newPassword")}
            onChange={({ target }: React.ChangeEvent<HTMLInputElement>) =>
              setPassword(target.value)
            }
            ref={passwordInputRef}
          />
          <InputButton
            onMouseUp={() => setShowPassword(false)}
            onMouseDown={() => setShowPassword(true)}
            onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
              e.preventDefault();
              setShowPassword(!showPassword);
            }}
            type="button"
          >
            {showPassword ? <EyeSlashIcon /> : <EyeIcon />}
          </InputButton>
        </InputWrapper>
        <FormButton type="submit" $singleInput>
          {t("form.buttons.save")}
        </FormButton>
        {!!message && <Info $warning>{message}</Info>}
      </Form>
    </>
  );
};
