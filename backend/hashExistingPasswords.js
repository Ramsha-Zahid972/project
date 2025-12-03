// hashExistingPasswords.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import Team from "./models/Team.js";
import Admin from "./models/Admin.js";

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected");
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const hashPasswords = async () => {
  await connectDB();

  // ---------------- Teams ----------------
  const teams = await Team.find({});
  for (let team of teams) {
    // check if already hashed (bcrypt hash usually starts with $2)
    if (!team.password.startsWith("$2")) {
      const hashed = await bcrypt.hash(team.password, 10);
      team.password = hashed;
      await team.save({ validateBeforeSave: false }); // validation skip
      console.log(`Team ${team.teamName} password hashed`);
    }
  }

  // ---------------- Admins ----------------
  const admins = await Admin.find({});
  for (let admin of admins) {
    if (!admin.password.startsWith("$2")) {
      const hashed = await bcrypt.hash(admin.password, 10);
      admin.password = hashed;
      await admin.save(); // Admin ke liye validation chahiye
      console.log(`Admin ${admin.name} password hashed`);
    }
  }

  console.log("All existing passwords are now hashed!");
  mongoose.disconnect();
};

hashPasswords();
