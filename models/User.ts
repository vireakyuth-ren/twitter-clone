import { Schema, models, model } from "mongoose"

const UserSchema = new Schema(
  {
    name: String,
    email: { type: String, required: true, unique: true },
    image: String,
  },
  { timestamps: true }
)

const User = models.User || model("User", UserSchema)

export default User