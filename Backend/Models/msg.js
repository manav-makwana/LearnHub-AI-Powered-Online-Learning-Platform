import mongoose, { Schema } from "mongoose";

const msgSchema = mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
    },
    msg: {
      type: String,
      required: true,
    },
    sender: {
      type: String,
      required: true,
    },
    edited: {
      type: Boolean,
    },
    imageInfo: {
      type: Boolean,
    },
    image: {
      type: String,
    },
  },
  { timestamps: true },
);

const Msg = mongoose.model("Msg", msgSchema);

export default Msg;
