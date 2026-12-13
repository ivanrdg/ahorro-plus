import { esES } from "@clerk/localizations";

/** esES de Clerk trata de «usted»; Ahorro+ tutea en todo el sitio. */
export const clerkEs = {
  ...esES,
  formFieldInputPlaceholder__emailAddress: "tu@correo.com",
  formFieldInputPlaceholder__emailAddress_username: "Tu correo o usuario",
  formFieldInputPlaceholder__firstName: "Tu nombre",
  formFieldInputPlaceholder__lastName: "Tu apellido",
  formFieldInputPlaceholder__password: "Tu contraseña",
  formFieldInputPlaceholder__signUpPassword: "Crea una contraseña",
  formFieldInputPlaceholder__backupCode: "Tu código de respaldo",
  formFieldInputPlaceholder__phoneNumber: "Tu número de celular",
  formFieldInputPlaceholder__username: "Tu nombre de usuario",
  signIn: {
    ...esES.signIn,
    start: { ...esES.signIn?.start, actionLink: "Crea tu cuenta", subtitle: "para continuar en {{applicationName}}" },
    password: { ...esES.signIn?.password, title: "Escribe tu contraseña", subtitle: "para continuar en {{applicationName}}" },
    emailCode: { ...esES.signIn?.emailCode, title: "Revisa tu correo", subtitle: "para continuar en {{applicationName}}" },
    resetPassword: {
      ...esES.signIn?.resetPassword,
      requiredMessage: "Por seguridad, necesitas cambiar tu contraseña.",
    },
  },
  signUp: {
    ...esES.signUp,
    start: { ...esES.signUp?.start, actionLink: "Entra" },
    emailCode: {
      ...esES.signUp?.emailCode,
      title: "Revisa tu correo",
      formSubtitle: "Escribe el código que te enviamos a tu correo",
      resendButton: "Reenviar código",
      subtitle: "para continuar en {{applicationName}}",
    },
  },
};
