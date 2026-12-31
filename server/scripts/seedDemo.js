import dotenv from "dotenv";
import mongoose from "mongoose";
import { Institution } from "../models/institutionSchema.js";
import { RosterRecord } from "../models/rosterRecordSchema.js";

dotenv.config({ path: "./config/config.env" });

const seedInstitutions = [
  {
    name: "Sunrise Public School",
    code: "SUNRISE-SCH",
    type: "school",
    contactEmail: "admin@sunriseschool.edu",
    academicSession: "2026-27",
    attendanceThreshold: 75,
  },
  {
    name: "Metro Engineering College",
    code: "METRO-COL",
    type: "college",
    contactEmail: "admin@metrocollege.edu",
    academicSession: "2026-27",
    attendanceThreshold: 75,
  },
  {
    name: "Horizon State University",
    code: "HORIZON-UNI",
    type: "university",
    contactEmail: "admin@horizonuni.edu",
    academicSession: "2026-27",
    attendanceThreshold: 75,
  },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "MERN_STACK_TASK_MANAGEMENT",
  });

  for (const data of seedInstitutions) {
    const inst = await Institution.findOneAndUpdate(
      { code: data.code },
      { $setOnInsert: data },
      { new: true, upsert: true }
    );
    const prefix = data.code.split("-")[0];
    const records = [
      { recordType: "admin", externalId: `${prefix}-ADM-001`, fullName: `${data.name} Admin`, email: `admin@${prefix.toLowerCase()}.edu` },
      { recordType: "faculty", externalId: `${prefix}-FAC-001`, fullName: "Dr. Anita Sharma", email: `faculty@${prefix.toLowerCase()}.edu`, department: "Computer Science" },
      { recordType: "student", externalId: `${prefix}-STU-001`, fullName: "Rahul Verma", email: `student@${prefix.toLowerCase()}.edu`, classLevel: data.type === "school" ? "Class 8" : "B.Tech", section: "A", department: data.type === "school" ? "" : "Computer Science", semester: data.type === "school" ? "" : "Sem 3" },
    ];
    for (const rec of records) {
      await RosterRecord.findOneAndUpdate(
        { institutionId: inst._id, recordType: rec.recordType, externalId: rec.externalId },
        { $setOnInsert: { ...rec, institutionId: inst._id } },
        { upsert: true }
      );
    }
    console.log(`Seeded ${data.code} (${data.type}) with ADM/FAC/STU IDs`);
  }

  await mongoose.disconnect();
};

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
