export const attachVideoFiles = (req, res, next) => {
  if (!req.body.sections || !req.files?.videos) {
    return next();
  }

  let fileIndex = 0;

  for (const section of req.body.sections) {
    for (const video of section.videos) {
      if (req.files.videos[fileIndex]) {
        video.file = {
          fieldname: req.files.videos[fileIndex].fieldname,
          originalname: req.files.videos[fileIndex].originalname,
          mimetype: req.files.videos[fileIndex].mimetype,
          path: req.files.videos[fileIndex].path,
        };

        fileIndex++;
      }
    }
  }

  next();
};

export default attachVideoFiles;