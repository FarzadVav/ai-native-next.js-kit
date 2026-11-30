"use server";

export async function sendLoginCode(phoneNumber: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    success: true,
    message: `A verification code was sent to ${phoneNumber}.`,
  };
}

export async function loginWithCode(phoneNumber: string, code: string) {
  await new Promise((resolve) => setTimeout(resolve, 500));

  if (code !== "1234") {
    return {
      success: false,
      message: "Invalid verification code",
    };
  }

  return {
    success: true,
    message: `Successfully logged in with ${phoneNumber}`,
  };
}

export async function logout() {
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    success: true,
    message: "You have been logged out successfully",
  };
}
