export const uploadProfileImage = (req, res) => {
  try {
    const imageUrl = req.file?.path || "";

    res.json({
      success: true,
      image: imageUrl,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Upload failed" });
  }
};


