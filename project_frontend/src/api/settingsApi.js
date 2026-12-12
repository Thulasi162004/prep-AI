import api from "./axios";

// =========================================================
// UPDATE PROFILE
// PUT /auth/profile
// =========================================================

export const updateProfile = async (data) => {
  const formData = new FormData();

  if (data.full_name !== undefined) {
    formData.append("full_name", data.full_name);
  }

  if (data.phone !== undefined) {
    formData.append("phone", data.phone);
  }

  if (data.resume) {
    formData.append("resume", data.resume);
  }

  const response = await api.put(
    "/auth/profile",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};


// =========================================================
// GET RESUME
// GET /auth/resume
// =========================================================

export const getResume = async () => {
  const response = await api.get(
    "/auth/resume"
  );

  return response.data;
};


// =========================================================
// DELETE PROFILE
// DELETE /auth/profile
// =========================================================

export const deleteProfile = async () => {
  const response = await api.delete(
    "/auth/profile"
  );

  return response.data;
};