import fs from "fs";
import path from "path";
import { APIRequestContext } from "@playwright/test";
import type { SoapCallOptions } from "../models/soap-call-options";

export async function callSoapService(
  request: APIRequestContext,
  options: SoapCallOptions,
): Promise<string> {
  const username = process.env[options.usernameEnv ?? "SOAP_GET_MED_USERNAME"] ?? "";
  const password = process.env[options.passwordEnv ?? "SOAP_GET_MED_PASSWORD"] ?? "";

  if (!username || !password) {
    throw new Error("SOAP credentials are not set in environment variables");
  }

  let body = fs
    .readFileSync(path.resolve(process.cwd(), options.templatePath), "utf-8")
    .replace("{username}", username)
    .replace("{password}", password);

  const response = await request.post(options.endpoint, {
    headers: {
      "Content-Type": "text/xml;charset=UTF-8",
      SOAPAction: options.soapAction,
    },
    data: body.trim(),
  });

  if (!response.ok()) {
    const errorBody = await response.text();
    throw new Error(`SOAP call failed ${response.status()}: ${errorBody}`);
  }

  return response.text();
}
