const validateSchema = (schema) => {
  return (req, res, next) => {
    const data = {
      ...req.body,
    };

    if (req.files) {
      Object.keys(req.files).forEach((key) => {
        if (req.files[key].length === 1) {
          data[key] = req.files[key][0];
        } else {
          data[key] = req.files[key];
        }
      });
    }

    const result = schema.safeParse(data);

    console.log(result);
    

    if (!result.success) {
      return res.status(400).json({
        success: false,
        errors: result.error.flatten().fieldErrors,
      });
    }

    req.body = result.data;
    next();
  };
};

export default validateSchema;