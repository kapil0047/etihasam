-- The flagship now has real imagery from its own film. Replace the development
-- placeholder only where staff have not already set a different image.
UPDATE "offerings" SET "image" = '/media/g/maharana.jpg', "image_alt" = 'Maharana Pratap in armour and saffron turban beside his horse, from The Legacy of Maharana film' WHERE "slug" = 'the-legacy-of-maharana' AND "image" = '/images/placeholders/stage-figure.jpg';
