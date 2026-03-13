const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(
    "mongodb+srv:mahe:mahe@cluster0.h0bjhjt.mongodb.net/?appName=Cluster0"
    );

    console.log("MongoDB Connected");
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

module.exports = connectDB;
