/**
 * Mailosaur services for API email testing
 *
 * This module provides email testing capabilities using Mailosaur
 * for API test automation (MFA, OTP verification).
 */

// Re-export everything from mailosaur subfolder
export * from "./mailosaur";

// TestMu AI / LambdaTest cloud test setup
export { test as ltTest, getLTProjects } from "./testmu-setup";
