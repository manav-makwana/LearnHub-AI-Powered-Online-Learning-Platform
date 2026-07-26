// calculate avg rating and total raters
export const calculaterating = (courseratings) => {
  let sum = 0;
  const raters = courseratings.length;
  courseratings.map((rating) => {
    sum += rating.rating;
  });
  let rating = sum / raters;
  let avgrating = Math.round(rating * 100) / 100;  
  return { avgrating, raters };
};
