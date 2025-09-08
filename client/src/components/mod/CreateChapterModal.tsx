import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

import { Button } from '@/components/ui/button';
import type { Chapter } from '@/types/type';
import { X } from 'lucide-react';
import { useStoriesStore } from '@/store/useStoryStore';
import { useChapterStore } from '@/store/useChapterStore';

interface AddChapterModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Chapter
}

export default function AddChapterModal({ isOpen, onClose, initialData }: AddChapterModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const {selectedStory, setSelectedStory} = useStoriesStore();
  const {loading, createChapter, updateChapter} = useChapterStore();

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description);
      setTrailerUrl(initialData.trailer_video_url || '');
      setTags(initialData.tags || []);
    } else {
      setTitle('');
      setDescription('');
      setTrailerUrl('');
      setTags([]);
    }
  }, [initialData]);

  const handleRemoveTag = (tag: string) => {
    setTags((prev) => prev.filter((i) => i !== tag));
  };
  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags((prev) => [...prev, tagInput.trim()]);
      setTagInput('');
    }
  };

    const handleSave = async () => {
      if (!title.trim() || !selectedStory?.story_id) return;
    
      let savedChapter: Chapter | null = null;
    
      if (initialData) {
        savedChapter = await updateChapter(selectedStory.story_id, initialData.chapter_id, {
          title,
          description,
          trailer_video_url: trailerUrl,
          tags,
          timeline_id: initialData.timeline_id
        });
      } else {
        savedChapter = await createChapter(selectedStory.story_id, {
          title,
          description,
          trailer_video_url: trailerUrl,
          tags,
        });
      }

      if (savedChapter) {
        const currentChapters = selectedStory.chapters ?? []; 
    
        setSelectedStory({
          ...selectedStory,
          chapters: initialData
            ? currentChapters.map((li) =>
                li.chapter_id === savedChapter.chapter_id ? savedChapter : li
              )
            : [...currentChapters, savedChapter],
        });
      }
    
      setTitle('');
      setDescription('');
      setTrailerUrl('');
      setTags([]);
      onClose();
    };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Chapter</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Chapter Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            placeholder="Chapter Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <Input
            placeholder="Trailer Video URL"
            value={trailerUrl}
            onChange={(e) => setTrailerUrl(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium mb-2">Tags</label>
            {loading ? (
              <>
                <Skeleton className="h-10 w-full mb-2" />
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-6 w-16" />
                </div>
              </>
            ) : (
              <>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add tag"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' &&
                      (e.preventDefault(), handleAddTag())
                    }
                  />
                  <Button variant="secondary" onClick={handleAddTag}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map((tag) => (
                    <Badge
                    key={tag}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-1 p-0.5 rounded hover:bg-muted"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!title.trim()}>
            {loading ? 'Saving...' : initialData ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
