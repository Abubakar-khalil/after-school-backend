
require("dotenv").config();

const { MongoClient } = require("mongodb");
const lessons = require("./config/lessons");

async function seedDatabase() {
  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();

    const db = client.db("after_school_lessons");

    await db.collection("lessons").deleteMany({});

    const result = await db.collection("lessons").insertMany(lessons);

    console.log(`${result.insertedCount} lessons added successfully!`);

  } catch (error) {
    console.error("Error adding lessons:", error);
  } finally {
    await client.close();
  }
}

seedDatabase();
