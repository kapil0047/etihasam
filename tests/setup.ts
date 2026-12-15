import "dotenv/config";
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgres://etihasam:etihasam@localhost:5433/etihasam_test";
process.env.SMS_PROVIDER = "demo";
process.env.DEMO_CONTENT = "true";
