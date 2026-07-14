import React, { useState, useEffect } from 'react';
import { Service } from '@/lib/data';
import { ChevronLeft, Star, ThumbsUp, ThumbsDown, Sparkles, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import { db, doc, onSnapshot, setDoc, getDoc } from '@/lib/firebase';

interface Props {
  service: Service;
  onBack: () => void;
}

const ReviewCard = ({ review, serviceId }: { review: any, serviceId: string }) => {
  const { user, setShowAuthModal } = useAuthStore();
  const [likes, setLikes] = useState<string[]>([]);
  const [dislikes, setDislikes] = useState<string[]>([]);

  useEffect(() => {
    const docRef = doc(db, 'interactions', `${serviceId}_${review.id}`);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setLikes(data.likes || []);
        setDislikes(data.dislikes || []);
      } else {
        setLikes([]);
        setDislikes([]);
      }
    });
    return () => unsubscribe();
  }, [serviceId, review.id]);

  const handleInteraction = async (type: 'like' | 'dislike') => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const docRef = doc(db, 'interactions', `${serviceId}_${review.id}`);
    const docSnap = await getDoc(docRef);
    let newLikes = docSnap.exists() ? [...(docSnap.data().likes || [])] : [];
    let newDislikes = docSnap.exists() ? [...(docSnap.data().dislikes || [])] : [];

    if (type === 'like') {
      if (newLikes.includes(user.uid)) {
        newLikes = newLikes.filter(uid => uid !== user.uid);
      } else {
        newLikes.push(user.uid);
        newDislikes = newDislikes.filter(uid => uid !== user.uid);
      }
    } else {
      if (newDislikes.includes(user.uid)) {
        newDislikes = newDislikes.filter(uid => uid !== user.uid);
      } else {
        newDislikes.push(user.uid);
        newLikes = newLikes.filter(uid => uid !== user.uid);
      }
    }

    await setDoc(docRef, { likes: newLikes, dislikes: newDislikes }, { merge: true });
  };

  const isLiked = user && likes.includes(user.uid);
  const isDisliked = user && dislikes.includes(user.uid);

  return (
    <div className="bg-white border border-[var(--border)] rounded-[16px] p-5 shadow-sm">
      <div className="flex justify-between items-start mb-3">
        <div className="flex gap-3 items-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 text-emerald-700 flex items-center justify-center font-[700] text-[14px] shadow-sm">
            {review.user[0]}
          </div>
          <div>
            <span className="text-[14px] font-[700] text-[var(--zinc-900)] block">{review.user}</span>
            <span className="text-[11px] text-[var(--zinc-400)] font-[500]">{review.date}</span>
          </div>
        </div>
        <div className="flex bg-gray-50 px-2 py-1 rounded-full border border-gray-100">
          {Array.from({length: 5}).map((_, i) => (
            <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-[var(--amber)] text-[var(--amber)]' : 'fill-gray-200 text-gray-200'}`} />
          ))}
        </div>
      </div>
      <p className="text-[13px] text-[var(--zinc-600)] leading-relaxed">&quot;{review.comment}&quot;</p>
      
      <div className="mt-4 flex items-center justify-end gap-3 border-t border-gray-50 pt-3">
        <button 
          onClick={() => handleInteraction('like')}
          className={`flex items-center gap-1.5 text-[11px] font-[600] transition-colors ${isLiked ? 'text-[var(--emerald)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-700)]'}`}
        >
          <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} /> {likes.length > 0 ? likes.length : 'Helpful'}
        </button>
        <button 
          onClick={() => handleInteraction('dislike')}
          className={`flex items-center gap-1.5 text-[11px] font-[600] transition-colors ${isDisliked ? 'text-[var(--amber)]' : 'text-[var(--zinc-400)] hover:text-[var(--zinc-700)]'}`}
        >
          <ThumbsDown className={`w-3.5 h-3.5 ${isDisliked ? 'fill-current' : ''}`} />
        </button>
      </div>
    </div>
  );
};

export default function ReviewsScreen({ service, onBack }: Props) {
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        setLoadingSummary(true);
        const res = await fetch('/api/reviews/summarize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ serviceId: service.id })
        });
        const data = await res.json();
        if (data.summary) {
          setAiSummary(data.summary);
        }
      } catch (e) {
        console.error("Failed to fetch AI summary", e);
      } finally {
        setLoadingSummary(false);
      }
    };
    
    fetchSummary();
  }, [service.id]);

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg)] overflow-hidden relative">
      <div className="px-5 pt-8 pb-4 bg-white flex items-center gap-4 flex-shrink-0 z-20 sticky top-0 shadow-sm border-b border-[var(--border)]">
        <button onClick={onBack} className="p-1 -ml-1 text-[var(--zinc-900)] bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-[18px] font-[800] m-0 tracking-tight text-[var(--zinc-900)]">Ratings & Reviews</h1>
          <p className="text-[12px] text-[var(--zinc-500)] mt-0.5">{service.provider}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 bg-white border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex flex-col items-center">
            <span className="text-[48px] font-[900] text-[var(--zinc-900)] leading-none tracking-tighter">{service.rating}</span>
            <span className="text-[12px] font-[600] text-[var(--zinc-400)] uppercase tracking-wide mt-1">out of 5</span>
          </div>
          <div className="flex-1 max-w-[180px] flex flex-col gap-1.5">
            {[5, 4, 3, 2, 1].map((stars) => {
              const count = stars === 5 ? Math.floor(service.reviewsCount * 0.7) : 
                            stars === 4 ? Math.floor(service.reviewsCount * 0.2) : 
                            stars === 3 ? Math.floor(service.reviewsCount * 0.05) : 0;
              const percent = (count / service.reviewsCount) * 100;
              return (
                <div key={stars} className="flex items-center gap-2">
                  <div className="flex text-[var(--amber)]">
                    {Array.from({length: stars}).map((_, i) => <Star key={i} className="w-2.5 h-2.5 fill-current" />)}
                  </div>
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-[var(--zinc-800)] rounded-full" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
            <div className="text-right text-[10px] text-[var(--zinc-400)] font-[500] mt-1">{service.reviewsCount} Ratings</div>
          </div>
        </div>

        <div className="p-5">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-[16px] p-5 shadow-sm mb-6 relative overflow-hidden">
            <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-indigo-200/50 to-purple-200/50 rounded-full blur-xl pointer-events-none" />
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-[14px] font-[800] text-indigo-900 tracking-tight">AI Review Summary</h3>
            </div>
            {loadingSummary ? (
              <div className="flex items-center gap-2 text-[13px] text-indigo-600/70 py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing {service.reviewsCount} reviews...</span>
              </div>
            ) : (
              <p className="text-[13px] leading-relaxed text-indigo-900/80 font-[500] relative z-10">
                {aiSummary || "Summary unavailable at this time."}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-4">
            {service.reviews.map(review => (
              <ReviewCard key={review.id} review={review} serviceId={service.id} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
