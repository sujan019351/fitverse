/**
 * Personalized Weekly Workout Schedule Generator
 * Generates a 7-day weekly split covering Chest, Back, Shoulders, Arms, Legs, Abs, and Cardio
 * tailored to fitness goal, experience level, available days, and equipment.
 */

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const SPLIT_TEMPLATES = {
  2: [
    { focus: 'Full Body Strength & Core', categories: ['Chest', 'Back', 'Legs', 'Abs'] },
    { focus: 'Full Body Power, Shoulders & Cardio', categories: ['Shoulders', 'Arms', 'Legs', 'Cardio'] },
  ],
  3: [
    { focus: 'Push (Chest, Shoulders & Triceps)', categories: ['Chest', 'Shoulders', 'Arms', 'Abs'] },
    { focus: 'Pull & Core (Back, Biceps & Abs)', categories: ['Back', 'Arms', 'Abs'] },
    { focus: 'Legs & Conditioning', categories: ['Legs', 'Cardio', 'Abs'] },
  ],
  4: [
    { focus: 'Chest, Shoulders & Triceps', categories: ['Chest', 'Shoulders', 'Arms'] },
    { focus: 'Back, Biceps & Abs', categories: ['Back', 'Arms', 'Abs'] },
    { focus: 'Legs & Glute Power', categories: ['Legs', 'Abs'] },
    { focus: 'Upper Mix, Arms & Cardio Conditioning', categories: ['Shoulders', 'Arms', 'Cardio', 'Abs'] },
  ],
  5: [
    { focus: 'Chest & Abs', categories: ['Chest', 'Abs'] },
    { focus: 'Back & Rear Delts', categories: ['Back', 'Shoulders'] },
    { focus: 'Legs & Core Stability', categories: ['Legs', 'Abs'] },
    { focus: 'Shoulders & Arms Hypertrophy', categories: ['Shoulders', 'Arms'] },
    { focus: 'Athletic Cardio & Core Burn', categories: ['Cardio', 'Abs'] },
  ],
  6: [
    { focus: 'Chest & Triceps', categories: ['Chest', 'Arms'] },
    { focus: 'Back & Biceps', categories: ['Back', 'Arms'] },
    { focus: 'Legs & Abs', categories: ['Legs', 'Abs'] },
    { focus: 'Shoulders & Arms', categories: ['Shoulders', 'Arms'] },
    { focus: 'Lower Body & Core', categories: ['Legs', 'Abs'] },
    { focus: 'Cardio & Core Conditioning', categories: ['Cardio', 'Abs'] },
  ],
  7: [
    { focus: 'Chest Power', categories: ['Chest', 'Abs'] },
    { focus: 'Back Thickness & Width', categories: ['Back'] },
    { focus: 'Legs Strength', categories: ['Legs'] },
    { focus: 'Shoulders & Traps', categories: ['Shoulders', 'Abs'] },
    { focus: 'Arms Pump (Biceps & Triceps)', categories: ['Arms'] },
    { focus: 'Cardio & HIIT Conditioning', categories: ['Cardio'] },
    { focus: 'Core, Abs & Active Mobility', categories: ['Abs', 'Cardio'] },
  ],
};

// Which day indexes (0=Mon..6=Sun) are training days for a given daysPerWeek
const TRAINING_DAY_SLOTS = {
  1: [0],
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

function isEquipmentCompatible(exercise, equipmentPref) {
  const exEquip = (exercise.equipmentCategory || exercise.equipment || '').toLowerCase();
  if (equipmentPref === 'Full Gym') return true;
  if (equipmentPref === 'Dumbbells & Bench') {
    return (
      exEquip.includes('dumbbell') ||
      exEquip.includes('bodyweight') ||
      exEquip.includes('jump rope') ||
      exercise.equipmentCategory === 'Dumbbells & Bench' ||
      exercise.equipmentCategory === 'Bodyweight / Home'
    );
  }
  if (equipmentPref === 'Resistance Bands') {
    return (
      exEquip.includes('band') ||
      exEquip.includes('bodyweight') ||
      exercise.equipmentCategory === 'Resistance Bands' ||
      exercise.equipmentCategory === 'Bodyweight / Home'
    );
  }
  if (equipmentPref === 'Bodyweight / Home') {
    return (
      exEquip.includes('bodyweight') ||
      exEquip.includes('pull-up') ||
      exEquip.includes('jump rope') ||
      exercise.equipmentCategory === 'Bodyweight / Home'
    );
  }
  return true;
}

function getTrainingParams(goal, experience) {
  const baseSets = experience === 'beginner' ? 3 : experience === 'advanced' ? 4 : 3;

  if (goal === 'Muscle Building' || goal === 'Weight Gain') {
    return { sets: baseSets + (experience === 'intermediate' ? 1 : 0), reps: '8-12', restSeconds: 90 };
  }
  if (goal === 'Fat Loss' || goal === 'Weight Loss') {
    return { sets: baseSets, reps: '12-15', restSeconds: 45 };
  }
  if (goal === 'Lean Body / Body Recomposition') {
    return { sets: baseSets, reps: '10-12', restSeconds: 60 };
  }
  return { sets: baseSets, reps: '10-15', restSeconds: 60 };
}

function buildCustomTargetSplit(targetMuscles, daysPerWeek) {
  const valid = targetMuscles.filter(Boolean);
  if (valid.length === 0) return SPLIT_TEMPLATES[daysPerWeek] || SPLIT_TEMPLATES[4];

  const days = [];
  for (let i = 0; i < daysPerWeek; i++) {
    if (valid.length === 1) {
      const primary = valid[0];
      const secondary = primary === 'Cardio' ? 'Abs' : i % 2 === 0 ? 'Abs' : 'Cardio';
      days.push({
        focus: `${primary} Focus & ${secondary}`,
        categories: [primary, secondary],
      });
    } else if (valid.length <= daysPerWeek) {
      const primary = valid[i % valid.length];
      const partner = valid[(i + 1) % valid.length];
      const cats = primary === partner ? [primary] : [primary, partner];
      if (!cats.includes('Abs') && i % 2 === 0) cats.push('Abs');
      days.push({
        focus: `${cats.join(' + ')} Targeted Session`,
        categories: cats,
      });
    } else {
      const chunkSize = Math.ceil(valid.length / daysPerWeek);
      const start = (i * chunkSize) % valid.length;
      const cats = [];
      for (let c = 0; c < chunkSize; c++) {
        const pick = valid[(start + c) % valid.length];
        if (!cats.includes(pick)) cats.push(pick);
      }
      days.push({
        focus: `${cats.join(', ')} Split`,
        categories: cats,
      });
    }
  }
  return days;
}

export function generateWeeklyWorkoutSchedule(user, allExercises, options = {}) {
  const goal = options.fitnessGoal || user.fitnessGoal || 'General Fitness';
  const experience = options.experience || user.fitnessExperience || 'intermediate';
  const daysPerWeek = Math.max(2, Math.min(7, Number(options.daysPerWeek || user.workoutDaysPerWeek || 4)));
  const equipment = options.equipment || user.availableEquipment || 'Full Gym';
  const targetMuscleGroups = Array.isArray(options.targetMuscleGroups)
    ? options.targetMuscleGroups.filter(Boolean)
    : [];

  const compatibleExercises = allExercises.filter((ex) => isEquipmentCompatible(ex, equipment));
  const pool = compatibleExercises.length >= 10 ? compatibleExercises : allExercises;

  const params = getTrainingParams(goal, experience);
  const template =
    targetMuscleGroups.length > 0
      ? buildCustomTargetSplit(targetMuscleGroups, daysPerWeek)
      : SPLIT_TEMPLATES[daysPerWeek] || SPLIT_TEMPLATES[4];
  const activeIndices = TRAINING_DAY_SLOTS[daysPerWeek] || TRAINING_DAY_SLOTS[4];

  let templatePointer = 0;
  const days = DAY_NAMES.map((dayName, idx) => {
    const isTrainingDay = activeIndices.includes(idx);
    if (!isTrainingDay) {
      return {
        dayNumber: idx + 1,
        dayName,
        focus: 'Active Recovery & Mobility',
        muscleGroups: ['Recovery'],
        isRestDay: true,
        estimatedMinutes: 20,
        estimatedCalories: 80,
        completed: false,
        exercises: [],
      };
    }

    const dayTemplate = template[templatePointer % template.length];
    templatePointer += 1;

    const selected = [];
    const perCatTarget = dayTemplate.categories.length <= 2 ? 3 : 2;

    for (const cat of dayTemplate.categories) {
      const catExercises = pool.filter((ex) => ex.category === cat);
      const preferredDiff = catExercises.filter((ex) => ex.difficulty === experience);
      const ordered = [...preferredDiff, ...catExercises.filter((ex) => ex.difficulty !== experience)];

      for (const ex of ordered.slice(0, perCatTarget)) {
        if (!selected.some((s) => String(s.exercise) === String(ex._id))) {
          const isCardioOrAbs = ex.category === 'Cardio' || ex.category === 'Abs';
          selected.push({
            exercise: ex._id,
            name: ex.name,
            category: ex.category,
            muscleGroup: ex.muscleGroup,
            secondaryMuscles: ex.secondaryMuscles || '',
            equipment: ex.equipment,
            imageUrl: ex.imageUrl,
            videoUrl: ex.videoUrl || '',
            instructions: ex.instructions || [],
            sets: isCardioOrAbs ? ex.defaultSets || 3 : params.sets,
            reps: isCardioOrAbs ? ex.defaultReps || '15-20' : params.reps,
            restSeconds: isCardioOrAbs ? 45 : ex.restSeconds || params.restSeconds,
            completed: false,
          });
        }
      }
    }

    // For Fat Loss or Recomposition, ensure at least 1 Cardio or Abs finisher on main days if missing
    if (
      (goal === 'Fat Loss' || goal === 'Weight Loss' || goal === 'Lean Body / Body Recomposition') &&
      !selected.some((s) => s.category === 'Cardio')
    ) {
      const cardioPick = pool.find((ex) => ex.category === 'Cardio');
      if (cardioPick) {
        selected.push({
          exercise: cardioPick._id,
          name: cardioPick.name,
          category: cardioPick.category,
          muscleGroup: cardioPick.muscleGroup,
          secondaryMuscles: cardioPick.secondaryMuscles || '',
          equipment: cardioPick.equipment,
          imageUrl: cardioPick.imageUrl,
          videoUrl: cardioPick.videoUrl || '',
          instructions: cardioPick.instructions || [],
          sets: cardioPick.defaultSets || 4,
          reps: cardioPick.defaultReps || '12-15 min',
          restSeconds: 45,
          completed: false,
        });
      }
    }

    const estimatedMinutes = Math.max(30, selected.length * 9);
    const estimatedCalories = Math.round(
      selected.reduce((sum, item) => sum + item.sets * 22, 0) + (goal === 'Fat Loss' ? 60 : 20)
    );

    return {
      dayNumber: idx + 1,
      dayName,
      focus: dayTemplate.focus,
      muscleGroups: dayTemplate.categories,
      isRestDay: false,
      estimatedMinutes,
      estimatedCalories,
      completed: false,
      exercises: selected,
    };
  });

  const focusLabel =
    targetMuscleGroups.length > 0
      ? `${targetMuscleGroups.slice(0, 3).join('/')} Focus`
      : goal;

  return {
    title: `${focusLabel} • ${daysPerWeek}-Day ${equipment} Split`,
    fitnessGoal: goal,
    experience,
    daysPerWeek,
    equipment,
    targetMuscleGroups,
    days,
  };
}
