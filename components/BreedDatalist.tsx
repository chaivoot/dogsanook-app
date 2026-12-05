// Shared datalist of common dog breeds, referenced by breed inputs via
// list="dog-breeds". Rendered once in the root layout (renders nothing visible).
const BREEDS = [
  'พันทาง (Mixed)',
  'ไทยหลังอาน (Thai Ridgeback)',
  'บางแก้ว (Bangkaew)',
  'Shih Tzu',
  'Pomeranian',
  'Poodle',
  'Toy Poodle',
  'Golden Retriever',
  'Labrador Retriever',
  'Chihuahua',
  'Shetland Sheepdog',
  'Siberian Husky',
  'French Bulldog',
  'English Bulldog',
  'Beagle',
  'Pembroke Welsh Corgi',
  'Shiba Inu',
  'Jack Russell Terrier',
  'Dachshund',
  'Border Collie',
  'German Shepherd',
  'Pug',
  'Maltese',
  'Yorkshire Terrier',
  'Miniature Pinscher',
  'Rottweiler',
  'Cavalier King Charles Spaniel',
];

export default function BreedDatalist() {
  return (
    <datalist id="dog-breeds">
      {BREEDS.map((b) => (
        <option key={b} value={b} />
      ))}
    </datalist>
  );
}
