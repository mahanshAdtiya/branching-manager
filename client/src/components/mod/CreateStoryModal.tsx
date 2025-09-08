import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useStoriesStore } from '@/store/useStoryStore';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { Story } from '@/types/type';

export default function AddStoryModal({ isOpen, onClose, initialData }: {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Story;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const { createStory } = useStoriesStore();

  useEffect(() =>{
    if (initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description);
    }
  }, [initialData]);

  const handleSave = () => {
    if (!title.trim() || !description.trim()) return;
    createStory({ title, description });
    setTitle('');
    setDescription('');
    onClose();
  };


  const isFormValid = title.trim() !== '' && description.trim() !== '';

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Story</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <label className="block text-sm font-medium mb-2">Story Title</label>
            <Input
                placeholder="Story Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

            <label className="block text-sm font-medium mb-2">Story Description</label>
            <Textarea
              placeholder="Story Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>

            {/* Tooltip wraps the Create button if invalid */}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      onClick={handleSave}
                      disabled={!isFormValid}
                      className="disabled:cursor-not-allowed"
                    >
                      Create Story
                    </Button>
                  </span>
                </TooltipTrigger>
                {!isFormValid && (
                  <TooltipContent>
                    Please enter both a title and description.
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}