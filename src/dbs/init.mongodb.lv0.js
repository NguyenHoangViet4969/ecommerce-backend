"use strict";
import mongoose from "mongoose";
const connectString =
  "mongodb+srv://nguyenhoangviet532:123456789aa@twitter.ea1yc.mongodb.net/";

mongoose
  .connect(connectString)
  .then((_) => {
    console.log("Connected to MongoDB");
  })
  .catch((err) => {
    console.log("Error Connect!");
  });

//dev
if (1 === 1) {
  mongoose.set("debug", true); // bật chế độ debug để hiển thị các câu lệnh MongoDB trong console
  mongoose.set("debug", { color: true });
}

export default mongoose;
