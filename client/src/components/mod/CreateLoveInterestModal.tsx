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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { X } from 'lucide-react';
import { useLoveInterestStore } from '@/store/useLoveInterestStore';
import type { LoveInterest } from '@/types/type';
import { useStoriesStore } from '@/store/useStoryStore';

export default function CreateLoveInterestModal({
  isOpen,
  onClose,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  initialData?: LoveInterest;
}) {
  const [name, setName] = useState('');
  const [profileImg, setProfileImg] = useState('');
  const [unlockNode, setUnlockNode] = useState('');
  const [aboutMe, setAboutMe] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState<string[]>([]);

  const { createLoveInterest, updateLoveInterest, loading } = useLoveInterestStore();
  const { selectedStory, setSelectedStory } = useStoriesStore();

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setProfileImg(initialData.profile_img || '');
      setUnlockNode(initialData.unlock_node || '');
      setAboutMe(initialData.about_me);
      setInterests(initialData.interests || []);
    } else {
      setName('');
      setProfileImg('');
      setUnlockNode('');
      setAboutMe('');
      setInterests([]);
    }
  }, [initialData]);

  const handleAddInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests((prev) => [...prev, interestInput.trim()]);
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setInterests((prev) => prev.filter((i) => i !== interest));
  };

  const handleSave = async () => {
    if (!name.trim() || !selectedStory?.story_id) return;
  
    let savedLoveInterest: LoveInterest | null = null;
  
    if (initialData) {
      savedLoveInterest = await updateLoveInterest(selectedStory.story_id, initialData.love_interest_id, {
        love_interest_id: initialData.love_interest_id,
        name,
        profile_img: profileImg,
        unlock_node: unlockNode,
        about_me: aboutMe,
        interests: interests,
        story_id: selectedStory.story_id,
      });
    } else {
      savedLoveInterest = await createLoveInterest(selectedStory.story_id, {
        name,
        profile_img: profileImg,
        unlock_node: unlockNode,
        about_me: aboutMe,
        interests,
        story_id: selectedStory.story_id,
      });
    }
  
    if (savedLoveInterest) {
      const currentLoveInterests = selectedStory.love_interests ?? []; 
  
      setSelectedStory({
        ...selectedStory,
        love_interests: initialData
          ? currentLoveInterests.map((li) =>
              li.love_interest_id === savedLoveInterest.love_interest_id ? savedLoveInterest : li
            )
          : [...currentLoveInterests, savedLoveInterest],
      });
    }
  
    setName('');
    setProfileImg('');
    setUnlockNode('');
    setAboutMe('');
    setInterests([]);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Edit Love Interest' : 'Create Love Interest'}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Story</label>
            <Input value={selectedStory?.title || ''} disabled readOnly />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            {loading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Profile Image URL
            </label>
            {loading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Input
                value={profileImg}
                onChange={(e) => setProfileImg(e.target.value)}
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Unlock Node</label>
            {loading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Input
                value={unlockNode}
                onChange={(e) => setUnlockNode(e.target.value)}
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">About Me</label>
            {loading ? (
              <Skeleton className="h-20 w-full" />
            ) : (
              <Textarea
                value={aboutMe}
                onChange={(e) => setAboutMe(e.target.value)}
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Interests</label>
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
                    placeholder="Add interest"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' &&
                      (e.preventDefault(), handleAddInterest())
                    }
                  />
                  <Button variant="secondary" onClick={handleAddInterest}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {interests.map((interest) => (
                    <Badge
                    key={interest}
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    {interest}
                    <button
                      type="button"
                      onClick={() => handleRemoveInterest(interest)}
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
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? 'Saving...' : initialData ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}