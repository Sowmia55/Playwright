export interface SoapCallOptions {
  templatePath: string;
  endpoint: string;
  soapAction: string;
  usernameEnv?: string;
  passwordEnv?: string;
}
