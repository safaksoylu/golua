import express from 'express';
import cors from 'cors';
import { simpleGit } from 'simple-git';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Proje root dizini
const projectRoot = join(__dirname, '..');

// Git instance
const git = simpleGit(projectRoot);

// Middleware
app.use(cors());
app.use(express.json());

// Git branch bilgisi
app.get('/api/git/branch', async (req, res) => {
  try {
    const status = await git.status();
    res.json({ success: true, branch: status.current });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Git status
app.get('/api/git/status', async (req, res) => {
  try {
    const status = await git.status();
    res.json({ 
      success: true, 
      status: {
        modified: status.modified,
        created: status.created,
        deleted: status.deleted,
        renamed: status.renamed,
        files: status.files,
        staged: status.staged,
        ahead: status.ahead,
        behind: status.behind
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Git pull
app.post('/api/git/pull', async (req, res) => {
  try {
    const result = await git.pull();
    res.json({ 
      success: true, 
      message: 'Pull işlemi başarılı',
      summary: result.summary
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Pull işlemi başarısız' 
    });
  }
});

// Git push
app.post('/api/git/push', async (req, res) => {
  try {
    const result = await git.push();
    res.json({ 
      success: true, 
      message: 'Push işlemi başarılı',
      result 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Push işlemi başarısız' 
    });
  }
});

// Git commit
app.post('/api/git/commit', async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!message || !message.trim()) {
      return res.status(400).json({ 
        success: false, 
        error: 'Commit mesajı gerekli' 
      });
    }

    // Önce tüm değişiklikleri stage'e ekle
    await git.add('.');
    
    // Commit yap
    const result = await git.commit(message.trim());
    
    res.json({ 
      success: true, 
      message: 'Commit başarılı',
      commit: result.commit,
      summary: result.summary
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Commit işlemi başarısız' 
    });
  }
});

// Git log
app.get('/api/git/log', async (req, res) => {
  try {
    const log = await git.log({ maxCount: 10 });
    res.json({ 
      success: true, 
      logs: log.all 
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Server başlat
app.listen(PORT, () => {
  console.log(`🚀 Git Server çalışıyor: http://localhost:${PORT}`);
  console.log(`📁 Proje dizini: ${projectRoot}`);
});
