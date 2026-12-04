"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";

import { auth } from "@/services/auth/auth";

export type AuthActionResult = {
  success: boolean;
  message: string;
};

export async function sendLoginCode(phoneNumber: string): Promise<AuthActionResult> {
  try {
    const data = await auth.api.sendPhoneNumberOTP({
      body: {
        phoneNumber,
      },
      headers: await headers(),
    });

    return {
      success: true,
      message: data.message ?? `A verification code was sent to ${phoneNumber}.`,
    };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: false,
      message: "Could not send the verification code.",
    };
  }
}

export async function loginWithCode(phoneNumber: string, code: string): Promise<AuthActionResult> {
  try {
    const data = await auth.api.verifyPhoneNumber({
      body: {
        code,
        phoneNumber,
        disableSession: false,
        updatePhoneNumber: false,
      },
      headers: await headers(),
    });

    if (!data.status) {
      return {
        success: false,
        message: `Failed to log in with ${phoneNumber}`,
      };
    }

    return {
      success: true,
      message: `Successfully logged in with ${phoneNumber}`,
    };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: false,
      message: "Could not verify the code.",
    };
  }
}

export async function logout(): Promise<AuthActionResult> {
  try {
    await auth.api.signOut({
      headers: await headers(),
    });

    return {
      success: true,
      message: "You have been logged out successfully",
    };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: false,
      message: "Could not log out. Please try again.",
    };
  }
}
