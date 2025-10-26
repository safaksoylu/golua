import { useState } from 'react';
import { 
  Folder, 
  FolderOpen, 
  File, 
  FileCode,
  FileJson,
  FileText,
  FilePlus,
  FolderPlus,
  Trash2,
  Edit,
  Copy
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const FileIcon = ({ fileName }) => {
  const ext = fileName.split('.').pop().toLowerCase();
  
  const iconProps = { className: "h-4 w-4 mr-2 flex-shrink-0" };
  
  if (['js', 'jsx', 'ts', 'tsx'].includes(ext)) {
    return <FileCode {...iconProps} className={cn(iconProps.className, "text-yellow-400")} />;
  }
  if (ext === 'json') {
    return <FileJson {...iconProps} className={cn(iconProps.className, "text-green-400")} />;
  }
  if (['md', 'txt'].includes(ext)) {
    return <FileText {...iconProps} className={cn(iconProps.className, "text-blue-400")} />;
  }
  
  return <File {...iconProps} className={cn(iconProps.className, "text-gray-400")} />;
};

const FileTreeItem = ({ item, onSelect, level = 0, selectedFile, onDelete, onRename, onAddFile, onAddFolder }) => {
  const [isOpen, setIsOpen] = useState(level === 0);

  const handleClick = () => {
    if (item.type === 'folder') {
      setIsOpen(!isOpen);
    } else {
      onSelect(item);
    }
  };

  const isSelected = selectedFile?.name === item.name && item.type === 'file';

  return (
    <div className="file-tree-item">
      <ContextMenu>
        <ContextMenuTrigger>
          <div 
            className={cn(
              "flex items-center py-1.5 px-2 cursor-pointer rounded-sm transition-colors hover:bg-[#2a2d2e]",
              isSelected && "bg-[#2a2d2e] text-white"
            )}
            style={{ paddingLeft: `${level * 16 + 8}px` }}
            onClick={handleClick}
          >
            {item.type === 'folder' ? (
              <>
                {isOpen ? (
                  <FolderOpen className="h-4 w-4 mr-2 text-blue-400 shrink-0" />
                ) : (
                  <Folder className="h-4 w-4 mr-2 text-blue-400 shrink-0" />
                )}
                <span className="text-sm font-medium truncate text-white">{item.name}</span>
              </>
            ) : (
              <>
                <FileIcon fileName={item.name} />
                <span className="text-sm truncate text-white">{item.name}</span>
              </>
            )}
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          {item.type === 'folder' && (
            <>
              <ContextMenuItem onClick={() => onAddFile(item)}>
                <FilePlus className="h-4 w-4 mr-2" />
                Yeni Dosya
              </ContextMenuItem>
              <ContextMenuItem onClick={() => onAddFolder(item)}>
                <FolderPlus className="h-4 w-4 mr-2" />
                Yeni Klasör
              </ContextMenuItem>
              <ContextMenuSeparator />
            </>
          )}
          <ContextMenuItem onClick={() => onRename(item)}>
            <Edit className="h-4 w-4 mr-2" />
            Yeniden Adlandır
          </ContextMenuItem>
          <ContextMenuItem onClick={() => navigator.clipboard.writeText(item.name)}>
            <Copy className="h-4 w-4 mr-2" />
            Adı Kopyala
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem 
            onClick={() => onDelete(item)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Sil
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      {item.type === 'folder' && isOpen && item.children && (
        <div className="folder-children">
          {item.children.map((child, index) => (
            <FileTreeItem 
              key={index} 
              item={child} 
              onSelect={onSelect} 
              level={level + 1}
              selectedFile={selectedFile}
              onDelete={onDelete}
              onRename={onRename}
              onAddFile={onAddFile}
              onAddFolder={onAddFolder}
            />
          ))}
        </div>
      )}
    </div>
  );
};

function SolutionExplorer({ files, onFileSelect, selectedFile, onFilesChange }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState(''); // 'newFile', 'newFolder', 'rename', 'delete'
  const [dialogValue, setDialogValue] = useState('');
  const [targetItem, setTargetItem] = useState(null);
  const [targetParent, setTargetParent] = useState(null);

  const handleAddFile = (parent) => {
    setDialogType('newFile');
    setDialogValue('');
    setTargetParent(parent);
    setDialogOpen(true);
  };

  const handleAddFolder = (parent) => {
    setDialogType('newFolder');
    setDialogValue('');
    setTargetParent(parent);
    setDialogOpen(true);
  };

  const handleRename = (item) => {
    setDialogType('rename');
    setDialogValue(item.name);
    setTargetItem(item);
    setDialogOpen(true);
  };

  const handleDelete = (item) => {
    setDialogType('delete');
    setTargetItem(item);
    setDialogOpen(true);
  };

  const findAndUpdateItem = (items, targetItem, updateFn) => {
    return items.map(item => {
      if (item === targetItem) {
        return updateFn(item);
      }
      if (item.children) {
        return {
          ...item,
          children: findAndUpdateItem(item.children, targetItem, updateFn)
        };
      }
      return item;
    });
  };

  const findAndRemoveItem = (items, targetItem) => {
    return items.filter(item => {
      if (item === targetItem) {
        return false;
      }
      if (item.children) {
        item.children = findAndRemoveItem(item.children, targetItem);
      }
      return true;
    });
  };

  const findAndAddItem = (items, parent, newItem) => {
    return items.map(item => {
      if (item === parent) {
        return {
          ...item,
          children: [...(item.children || []), newItem]
        };
      }
      if (item.children) {
        return {
          ...item,
          children: findAndAddItem(item.children, parent, newItem)
        };
      }
      return item;
    });
  };

  const handleDialogConfirm = () => {
    let newFiles = [...files];

    switch (dialogType) {
      case 'newFile':
        if (dialogValue.trim()) {
          const newFile = {
            name: dialogValue.trim(),
            type: 'file',
            content: ''
          };
          newFiles = findAndAddItem(newFiles, targetParent, newFile);
          onFilesChange(newFiles);
        }
        break;

      case 'newFolder':
        if (dialogValue.trim()) {
          const newFolder = {
            name: dialogValue.trim(),
            type: 'folder',
            children: []
          };
          newFiles = findAndAddItem(newFiles, targetParent, newFolder);
          onFilesChange(newFiles);
        }
        break;

      case 'rename':
        if (dialogValue.trim()) {
          newFiles = findAndUpdateItem(newFiles, targetItem, (item) => ({
            ...item,
            name: dialogValue.trim()
          }));
          onFilesChange(newFiles);
        }
        break;

      case 'delete':
        newFiles = findAndRemoveItem(newFiles, targetItem);
        onFilesChange(newFiles);
        break;
    }

    setDialogOpen(false);
    setDialogValue('');
    setTargetItem(null);
    setTargetParent(null);
  };

  const getDialogTitle = () => {
    switch (dialogType) {
      case 'newFile': return 'Yeni Dosya Oluştur';
      case 'newFolder': return 'Yeni Klasör Oluştur';
      case 'rename': return 'Yeniden Adlandır';
      case 'delete': return 'Silmeyi Onayla';
      default: return '';
    }
  };

  const getDialogDescription = () => {
    switch (dialogType) {
      case 'newFile': return `"${targetParent?.name}" içinde yeni bir dosya oluşturun.`;
      case 'newFolder': return `"${targetParent?.name}" içinde yeni bir klasör oluşturun.`;
      case 'rename': return 'Yeni adı girin.';
      case 'delete': return `"${targetItem?.name}" ${targetItem?.type === 'folder' ? 'klasörünü' : 'dosyasını'} silmek istediğinizden emin misiniz?`;
      default: return '';
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e] border-r border-gray-700">
      <div className="px-4 py-3 border-b border-gray-700 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Solution Explorer
        </h3>
        <div className="flex gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6"
            onClick={() => {
              setDialogType('newFile');
              setDialogValue('');
              setTargetParent(files[0]);
              setDialogOpen(true);
            }}
          >
            <FilePlus className="h-3.5 w-3.5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-6 w-6"
            onClick={() => {
              setDialogType('newFolder');
              setDialogValue('');
              setTargetParent(files[0]);
              setDialogOpen(true);
            }}
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2">
          {files.map((file, index) => (
            <FileTreeItem 
              key={index} 
              item={file} 
              onSelect={onFileSelect}
              selectedFile={selectedFile}
              onDelete={handleDelete}
              onRename={handleRename}
              onAddFile={handleAddFile}
              onAddFolder={handleAddFolder}
            />
          ))}
        </div>
      </ScrollArea>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{getDialogTitle()}</DialogTitle>
            <DialogDescription>{getDialogDescription()}</DialogDescription>
          </DialogHeader>
          {dialogType !== 'delete' && (
            <Input
              value={dialogValue}
              onChange={(e) => setDialogValue(e.target.value)}
              placeholder={dialogType === 'newFile' ? 'dosya.js' : 'klasor-adi'}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleDialogConfirm();
                }
              }}
              autoFocus
            />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              İptal
            </Button>
            <Button onClick={handleDialogConfirm}>
              {dialogType === 'delete' ? 'Sil' : 'Oluştur'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default SolutionExplorer;
