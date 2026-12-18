import axios from "axios";

// Turns any API error into one message to show the user.
export const handleApiError = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    // The message our backend sends: { success: false, message: "..." }
    if (error.response?.data?.message) {
      return error.response.data.message;
    }

    if (error.code === "ERR_NETWORK") {
      return "Cannot reach the server. Is the backend running?";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred";
};
