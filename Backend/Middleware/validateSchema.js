const validateSchema = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    console.log(result);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        errors: result.error.flatten().fieldErrors,
      });
    }
    console.log("by pass djkn");
    
    // Use validated data
    req.body = result.data;

    next();
  };
};

export default validateSchema;
