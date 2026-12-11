import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Check, ArrowUpRight } from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import SmartImage from '../common/SmartImage';
import api from '../../api/axios';

export default function RecommendedFoodCard({ data, onFoodLogged }) {
  const navigate = useNavigate();
  const [loggingId, setLoggingId] = useState(null);
  const [loggedIds, setLoggedIds] = useState({});
  const items = data?.items || [];

  const handleQuickLog = async (food, e) => {
    e.stopPropagation();
    setLoggingId(food._id);
    try {
      await api.post('/meals', {
        foodItemId: food._id,
        mealType: 'evening_snack',
        quantity: food.suggestedQuantity || 1,
      });
      setLoggedIds((prev) => ({ ...prev, [food._id]: true }));
      onFoodLogged?.();
    } finally {
      setLoggingId(null);
    }
  };

  return (
    <Card hover>
      <CardHeader
        title="Smart Food Recommendations"
        subtitle={`Goal-matched picks for ${data?.remainingCalories ?? 0} kcal & ${
          data?.remainingProtein ?? 0
        }g protein remaining`}
        action={
          <div className="flex items-center gap-4">
            <Link
              to="/foods"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#D6FF80] hover:underline"
            >
              Food Explorer <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/diet-planner"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#36E6B5] hover:underline"
            >
              Diet Planner <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
        {items.map((food) => {
          const isLogged = loggedIds[food._id];
          const qty = food.suggestedQuantity || 1;
          return (
            <div
              key={food._id}
              onClick={() => navigate(`/foods/${food._id}`)}
              className="cursor-pointer p-3.5 rounded-2xl bg-[#0B0C0E] border border-white/[0.06] hover:border-[#36E6B5]/45 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-24 rounded-xl overflow-hidden mb-2.5 bg-[#121316]">
                  <SmartImage
                    src={food.imageUrl}
                    alt={food.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-1.5 right-1.5 text-[10px] font-bold text-[#D6FF80] bg-black/70 px-2 py-0.5 rounded-lg">
                    {food.suggestedCalories ?? food.calories} kcal
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white line-clamp-1">{food.name}</h4>
                <p className="text-[10px] text-[#36E6B5] font-semibold mt-0.5">
                  {qty}× ({food.servingSize})
                </p>
              </div>

              <div className="mt-2.5 pt-2.5 border-t border-white/[0.05]">
                <div className="flex items-center justify-between text-[10px] text-zinc-400 mb-2.5">
                  <span>
                    P <strong className="text-white">{food.suggestedProtein ?? food.protein}g</strong>
                  </span>
                  <span>
                    C <strong className="text-white">{food.carbs}g</strong>
                  </span>
                  <span>
                    F <strong className="text-white">{food.fats}g</strong>
                  </span>
                </div>
                <button
                  type="button"
                  disabled={loggingId === food._id}
                  onClick={(e) => handleQuickLog(food, e)}
                  className={`w-full py-1.5 rounded-xl text-[11px] font-semibold inline-flex items-center justify-center gap-1 transition-all ${
                    isLogged
                      ? 'bg-[#36E6B5]/20 text-[#36E6B5] border border-[#36E6B5]/40'
                      : 'bg-white/[0.06] text-white hover:bg-[#D6FF80] hover:text-[#050505]'
                  }`}
                >
                  {isLogged ? (
                    <>
                      <Check className="w-3 h-3" /> Added
                    </>
                  ) : (
                    <>
                      <Plus className="w-3 h-3" /> {loggingId === food._id ? 'Adding...' : `Log ${qty}×`}
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
