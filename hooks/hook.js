import axios from "axios";

export const updateDBPost = async (payload, token) => {
  try {
    const res = await axios.post(
      import.meta.env.VITE_BASE_URL,
      {
        payload,
        auth: { token: token }
      },
      {
        headers: {
          "Content-Type": "text/plain",
        },
      }
    );
    if (res.status >= 200 && res.status < 400) {
      return res.data;
    }

    throw res.data.error;
  } catch (err) {
    throw err?.response?.data?.error || err;
  }
};

export const updateDbGet = async (token) => {
  try {
    const res = await axios.get(`${import.meta.env.VITE_BASE_URL}?token=${token}`);
    if (res.status >= 200 && res.status < 400) {
      return res.data;
    }

    throw res.data.error;
  } catch (err) {
    throw err?.response?.data?.error || err;
  }
};