"use server";

export async function sendLoginCode(phoneNumber: string) {
  // Fake server action: replace with your SMS provider.
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    success: true,
    message: `A verification code was sent to ${phoneNumber}.`,
  };
}

export async function loginWithCode(phoneNumber: string, code: string) {
  // Fake server action: replace with your authentication logic.
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (code !== "1234") {
    return {
      success: false,
      message: "Invalid verification code.",
    };
  }

  return {
    success: true,
    message: `Successfully logged in with ${phoneNumber}.`,
  };
}
