import fs from 'fs';
import https from 'https';
import path from 'path';

const url = 'https://api.alquran.cloud/v1/quran/en.sahih';

https.get(url, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    const json = JSON.parse(data);
    const quran = json.data.surahs.map(surah => ({
      number: surah.number,
      name: surah.englishName,
      englishNameTranslation: surah.englishNameTranslation,
      ayahs: surah.ayahs.map(ayah => ({
        number: ayah.numberInSurah,
        text: ayah.text
      }))
    }));
    
    const dir = path.join(process.cwd(), 'src', 'data');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    fs.writeFileSync(path.join(dir, 'quran.json'), JSON.stringify(quran, null, 2));
    console.log('Quran data saved successfully.');
  });
}).on('error', (err) => {
  console.error('Error: ', err.message);
});
