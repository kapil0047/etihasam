-- Hotels, hospitality services and wildlife packages are not Etihasam services.
-- Remove their unbooked slots and listings; anything a guest has already
-- booked or enquired about is kept, hidden as a draft.
DELETE FROM "blackout_dates" WHERE "offering_id" IN (SELECT "id" FROM "offerings" WHERE "kind" <> 'experience');--> statement-breakpoint
DELETE FROM "slots" WHERE "offering_id" IN (SELECT "id" FROM "offerings" WHERE "kind" <> 'experience') AND "id" NOT IN (SELECT "slot_id" FROM "reservations");--> statement-breakpoint
UPDATE "offerings" SET "status" = 'draft' WHERE "kind" <> 'experience';--> statement-breakpoint
DELETE FROM "offerings" o WHERE o."kind" <> 'experience' AND NOT EXISTS (SELECT 1 FROM "slots" s WHERE s."offering_id" = o."id") AND NOT EXISTS (SELECT 1 FROM "enquiries" e WHERE e."offering_id" = o."id");--> statement-breakpoint
DELETE FROM "venues" v WHERE v."slug" = 'demo-wildlife-lodge' AND NOT EXISTS (SELECT 1 FROM "slots" s WHERE s."venue_id" = v."id") AND NOT EXISTS (SELECT 1 FROM "offerings" o WHERE o."venue_id" = v."id") AND NOT EXISTS (SELECT 1 FROM "blackout_dates" b WHERE b."venue_id" = v."id");
