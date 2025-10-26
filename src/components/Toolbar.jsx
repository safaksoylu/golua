import { useState, useEffect } from 'react';
import { 
  Save, 
  GitBranch, 
  GitCommit,
  Upload,
  Download
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

// Git API fonksiyonları
const gitApi = {
  async getCurrentBranch() {
    try {
      const response = await fetch('/api/git/branch');
      const data = await response.json();
      return data.branch || 'main';
    } catch (error) {
      console.error('Branch bilgisi alınamadı:', error);
      return 'main';
    }
  },

  async pull() {
    try {
      const response = await fetch('/api/git/pull', { method: 'POST' });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Pull işlemi başarısız: ' + error.message);
    }
  },

  async push() {
    try {
      const response = await fetch('/api/git/push', { method: 'POST' });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Push işlemi başarısız: ' + error.message);
    }
  },

  async commit(message) {
    try {
      const response = await fetch('/api/git/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      });
      const data = await response.json();
      return data;
    } catch (error) {
      throw new Error('Commit işlemi başarısız: ' + error.message);
    }
  },

  async status() {
    try {
      const response = await fetch('/api/git/status');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Status bilgisi alınamadı:', error);
      return null;
    }
  }
};

function Toolbar({ onSave, hasUnsavedChanges, currentFile }) {
  const [gitDialogOpen, setGitDialogOpen] = useState(false);
  const [gitAction, setGitAction] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [branch, setBranch] = useState('main');
  const [isGitLoading, setIsGitLoading] = useState(false);

  // Branch bilgisini yükle
  useEffect(() => {
    gitApi.getCurrentBranch().then(setBranch);
  }, []);

  const handleSave = () => {
    if (currentFile && onSave) {
      onSave();
      toast.success('Dosya kaydedildi!');
    } else {
      toast.error('Kaydedilecek dosya yok!');
    }
  };

  const handleGitAction = (action) => {
    setGitAction(action);
    if (action === 'commit') {
      setCommitMessage('');
      setGitDialogOpen(true);
    } else {
      setGitDialogOpen(true);
    }
  };

  const executeGitAction = async () => {
    setIsGitLoading(true);
    try {
      switch (gitAction) {
        case 'pull': {
          toast.loading('Pull işlemi yapılıyor...');
          const pullResult = await gitApi.pull();
          toast.dismiss();
          if (pullResult.success) {
            toast.success('Git pull başarılı!');
          } else {
            toast.error(pullResult.error || 'Pull işlemi başarısız');
          }
          break;
        }
          
        case 'push': {
          toast.loading('Push işlemi yapılıyor...');
          const pushResult = await gitApi.push();
          toast.dismiss();
          if (pushResult.success) {
            toast.success('Git push başarılı!');
          } else {
            toast.error(pushResult.error || 'Push işlemi başarısız');
          }
          break;
        }
          
        case 'commit': {
          if (!commitMessage.trim()) {
            toast.error('Commit mesajı gerekli!');
            setIsGitLoading(false);
            return;
          }
          toast.loading('Commit oluşturuluyor...');
          const commitResult = await gitApi.commit(commitMessage.trim());
          toast.dismiss();
          if (commitResult.success) {
            toast.success(`Commit oluşturuldu: "${commitMessage}"`);
            setCommitMessage('');
          } else {
            toast.error(commitResult.error || 'Commit işlemi başarısız');
          }
          break;
        }
      }
      setGitDialogOpen(false);
    } catch (error) {
      toast.dismiss();
      toast.error(error.message || 'Git işlemi başarısız');
    } finally {
      setIsGitLoading(false);
    }
  };

  const getGitDialogTitle = () => {
    switch (gitAction) {
      case 'pull': return 'Git Pull';
      case 'push': return 'Git Push';
      case 'commit': return 'Git Commit';
      default: return 'Git İşlemi';
    }
  };

  const getGitDialogDescription = () => {
    switch (gitAction) {
      case 'pull': return 'Uzak depodan değişiklikleri çekmek istediğinizden emin misiniz?';
      case 'push': return 'Yerel değişikliklerinizi uzak depoya göndermek istediğinizden emin misiniz?';
      case 'commit': return 'Değişikliklerinizi commit etmek için bir mesaj girin.';
      default: return '';
    }
  };

  return (
    <>
      <div className="h-12 border-b border-gray-700 bg-[#1e1e1e] flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-white">Code Editor</span>
          {hasUnsavedChanges && (
            <Badge variant="secondary" className="text-xs">
              Kaydedilmemiş değişiklikler
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSave}
            disabled={!currentFile}
            className="gap-2"
          >
            <Save className="h-4 w-4" />
            Kaydet
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2">
                <GitBranch className="h-4 w-4" />
                Git
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => handleGitAction('pull')}>
                <Download className="h-4 w-4 mr-2" />
                Pull (Çek)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleGitAction('commit')}>
                <GitCommit className="h-4 w-4 mr-2" />
                Commit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleGitAction('push')}>
                <Upload className="h-4 w-4 mr-2" />
                Push (Gönder)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5 text-xs text-gray-400">
                Branch: <span className="text-white font-medium">{branch}</span>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={gitDialogOpen} onOpenChange={setGitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{getGitDialogTitle()}</DialogTitle>
            <DialogDescription>{getGitDialogDescription()}</DialogDescription>
          </DialogHeader>
          
          {gitAction === 'commit' && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-white mb-2 block">
                  Commit Mesajı
                </label>
                <Textarea
                  value={commitMessage}
                  onChange={(e) => setCommitMessage(e.target.value)}
                  placeholder="Değişiklikleri açıklayın..."
                  className="min-h-[100px]"
                  autoFocus
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setGitDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={executeGitAction}>
              {gitAction === 'pull' && 'Pull'}
              {gitAction === 'push' && 'Push'}
              {gitAction === 'commit' && 'Commit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Toolbar;
