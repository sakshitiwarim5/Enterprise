import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
export function loadSampleDocs() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const dir = path.join(__dirname, 'sample-docs');
  const files = fs.readdirSync(dir).filter(f=>f.endsWith('.txt'));
  const now = new Date();
  const metas = {
    'apac_q3_marketing.txt': { author:'Asha', department:'Marketing', type:'Doc', createdAt: new Date(now.getFullYear(),7,15).toISOString() },
    'ml_roadmap_2025.txt': { author:'John', department:'Data Science', type:'Wiki', createdAt: new Date(now.getFullYear(),0,10).toISOString() },
    'retention_presentation_notes.txt': { author:'John', department:'Product', type:'Presentation', createdAt: new Date(now.getFullYear(),5,5).toISOString() },
    'wiki_onboarding.txt': { author:'Priya', department:'HR', type:'Wiki', createdAt: new Date(now.getFullYear(),2,1).toISOString() }
  };
  return files.map(f=>{
    const content = fs.readFileSync(path.join(dir, f),'utf8');
    const title = f.replace('.txt','').replace(/_/g,' ');
    return { id: f, title, content, ...metas[f] };
  });
}