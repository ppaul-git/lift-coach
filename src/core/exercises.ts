import type { Equip, Exercise, Injury, Pattern, Profile } from './types';

// ---------------------------------------------------------------------------
// Exercise library. Home / bodyweight first, then gym.
// Rep ranges: loaded compounds 6–10, bodyweight 8–15, light accessories 12–20
// (light weights still build muscle when sets are taken close to failure).
// ---------------------------------------------------------------------------

const E = (e: Exercise) => e;

export const EXERCISES: Exercise[] = [
  // ---------------- Squat ladder (home) ----------------
  E({
    id: 'chair_squat', name: 'Chair Squat', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [12, 20], restSec: 90, stresses: ['knees'],
    cues: ['Feet shoulder-width, toes slightly out', 'Sit back until you lightly touch the chair', 'Knees track over your toes', 'Stand up without rocking'],
    alternatives: ['tempo_squat', 'glute_bridge'],
  }),
  E({
    id: 'tempo_squat', name: 'Tempo Squat (3 s down)', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [12, 20], restSec: 90, stresses: ['knees'],
    cues: ['Count 3 seconds on the way down', 'Go as deep as you can with a flat back', 'Pause 1 s at the bottom', 'Drive up through the whole foot'],
    alternatives: ['chair_squat', 'split_squat'],
  }),
  E({
    id: 'split_squat', name: 'Split Squat', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90, stresses: ['knees'],
    cues: ['Long stance, back heel up', 'Drop the back knee straight down', 'Front shin roughly vertical', 'Reps are per leg'],
    alternatives: ['tempo_squat', 'reverse_lunge'],
  }),
  E({
    id: 'bulgarian_split_squat', name: 'Bulgarian Split Squat', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90, stresses: ['knees'],
    cues: ['Back foot laces-down on a chair', 'Hop the front foot far enough forward', 'Lower until the back knee nearly touches', 'Slight forward lean is fine. Reps are per leg'],
    alternatives: ['split_squat', 'reverse_lunge'],
  }),
  E({
    id: 'db_bulgarian_split_squat', name: 'Bulgarian Split Squat + Dumbbells', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['chair', 'dumbbells'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90, stresses: ['knees'],
    cues: ['Same as Bulgarian split squat', 'Dumbbells hang at your sides', '2 s on the way down', 'Reps are per leg'],
    alternatives: ['bulgarian_split_squat', 'skater_squat'],
  }),
  E({
    id: 'skater_squat', name: 'Skater Squat', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [6, 12], restSec: 120, stresses: ['knees'],
    cues: ['Stand on one leg, other knee bent behind', 'Lower until the back knee touches a pillow', 'Arms forward for balance', 'Reps are per leg'],
    alternatives: ['db_bulgarian_split_squat', 'pistol_squat'],
  }),
  E({
    id: 'pistol_squat', name: 'Pistol Squat (to box)', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [5, 10], restSec: 120, stresses: ['knees'],
    cues: ['One leg straight out in front', 'Sit down to a low box or chair under control', 'Stand up without bouncing', 'Lower the box as you get stronger'],
    alternatives: ['skater_squat', 'db_bulgarian_split_squat'],
  }),
  E({
    id: 'reverse_lunge', name: 'Reverse Lunge', pattern: 'single_leg', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [10, 15], restSec: 75, stresses: ['knees'],
    cues: ['Step back, not forward: kinder to the knees', 'Both knees bend to about 90°', 'Push through the front heel to return', 'Reps are per leg'],
    alternatives: ['split_squat', 'step_up'],
  }),
  E({
    id: 'step_up', name: 'Step-Up', pattern: 'single_leg', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [10, 15], restSec: 75,
    cues: ['Whole foot on a sturdy chair or step', 'Push through the top leg, don’t jump off the bottom one', 'Lower slowly', 'Reps are per leg'],
    alternatives: ['reverse_lunge', 'split_squat'],
  }),

  // ---------------- Hinge ladder (home) ----------------
  E({
    id: 'glute_bridge', name: 'Glute Bridge', pattern: 'hinge', region: 'lower',
    muscles: ['Glutes', 'Hamstrings'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [12, 20], restSec: 75,
    cues: ['Lie on your back, heels close to your hips', 'Squeeze glutes and lift until hips are straight', 'Hold 1 s at the top', 'Don’t arch your lower back'],
    alternatives: ['hip_thrust_couch', 'slider_leg_curl'],
  }),
  E({
    id: 'hip_thrust_couch', name: 'Hip Thrust (shoulders on couch)', pattern: 'hinge', region: 'lower',
    muscles: ['Glutes', 'Hamstrings'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [12, 20], restSec: 75,
    cues: ['Upper back on the couch edge', 'Chin tucked, ribs down', 'Drive hips up to a flat tabletop', 'Pause 1 s at the top'],
    alternatives: ['glute_bridge', 'single_leg_glute_bridge'],
  }),
  E({
    id: 'single_leg_glute_bridge', name: 'Single-Leg Glute Bridge', pattern: 'hinge', region: 'lower',
    muscles: ['Glutes', 'Hamstrings'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [10, 15], restSec: 75,
    cues: ['One foot planted, other knee pulled to chest', 'Push through the planted heel', 'Keep hips level', 'Reps are per leg'],
    alternatives: ['hip_thrust_couch', 'single_leg_hip_thrust'],
  }),
  E({
    id: 'single_leg_hip_thrust', name: 'Single-Leg Hip Thrust', pattern: 'hinge', region: 'lower',
    muscles: ['Glutes', 'Hamstrings'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90,
    cues: ['Shoulders on couch, one foot planted', 'Full hip lockout with a 2 s squeeze', 'Hips stay level, no twisting', 'Reps are per leg'],
    alternatives: ['single_leg_glute_bridge', 'db_single_leg_rdl'],
  }),
  E({
    id: 'db_single_leg_rdl', name: 'Single-Leg RDL (dumbbells)', pattern: 'hamstring', region: 'lower',
    muscles: ['Hamstrings', 'Glutes'], equipment: ['dumbbells'], loaded: true, compound: false,
    repRange: [10, 15], restSec: 75, stresses: ['lower_back'],
    cues: ['Soft knee on the standing leg', 'Hinge at the hip, back leg rises behind you', 'Back flat, dumbbells close to the leg', 'Stop when you feel a strong hamstring stretch'],
    alternatives: ['slider_leg_curl', 'single_leg_glute_bridge'],
  }),
  E({
    id: 'slider_leg_curl', name: 'Slider Leg Curl (towel)', pattern: 'hamstring', region: 'lower',
    muscles: ['Hamstrings'], equipment: ['bodyweight'], loaded: false, compound: false,
    repRange: [8, 15], restSec: 75,
    cues: ['Lie on your back, heels on a towel on a smooth floor', 'Lift hips into a bridge', 'Slide heels out slowly, then curl them back in', 'Keep hips up the whole set'],
    alternatives: ['db_single_leg_rdl', 'single_leg_glute_bridge'],
  }),
  E({
    id: 'calf_raise', name: 'Calf Raise (on a step)', pattern: 'calves', region: 'lower',
    muscles: ['Calves'], equipment: ['bodyweight'], loaded: false, compound: false,
    repRange: [15, 25], restSec: 60,
    cues: ['Balls of the feet on a step edge', 'Full stretch at the bottom, 1 s pause', 'Rise as high as you can', 'Hold a wall for balance only'],
    alternatives: ['single_leg_calf_raise'],
  }),
  E({
    id: 'single_leg_calf_raise', name: 'Single-Leg Calf Raise', pattern: 'calves', region: 'lower',
    muscles: ['Calves'], equipment: ['bodyweight'], loaded: false, compound: false,
    repRange: [10, 20], restSec: 60,
    cues: ['One foot on the step edge', 'Full stretch, 1 s pause at the bottom', 'Squeeze at the top', 'Reps are per leg'],
    alternatives: ['calf_raise'],
  }),

  // ---------------- Horizontal push ladder (home) ----------------
  E({
    id: 'incline_pushup', name: 'Incline Push-Up (hands on table)', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps', 'Front delts'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90, stresses: ['wrists'],
    cues: ['Hands on a table or counter edge', 'Body in one straight line', 'Elbows about 45° from your body', 'Chest touches the edge'],
    alternatives: ['pushup', 'db_floor_press'],
  }),
  E({
    id: 'pushup', name: 'Push-Up', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps', 'Front delts'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90, stresses: ['wrists'],
    cues: ['Hands just wider than shoulders', 'Squeeze glutes, body in one line', 'Chest to a fist’s height off the floor', 'Sore wrists? Grip your dumbbells as handles'],
    alternatives: ['incline_pushup', 'deficit_pushup'],
  }),
  E({
    id: 'deficit_pushup', name: 'Deficit Push-Up', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps', 'Front delts'], equipment: ['dumbbells'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90,
    cues: ['Hands on your dumbbells (or books)', 'Lower your chest below your hands', 'Feel the stretch across the chest', 'Wrists stay straight on the handles'],
    alternatives: ['pushup', 'decline_pushup'],
  }),
  E({
    id: 'decline_pushup', name: 'Decline Push-Up (feet on chair)', pattern: 'h_push', region: 'upper',
    muscles: ['Upper chest', 'Triceps', 'Front delts'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90, stresses: ['wrists'],
    cues: ['Feet on a chair, hands on the floor', 'Keep hips in line, don’t pike', 'Forehead goes slightly forward of hands', 'Full lockout at the top'],
    alternatives: ['deficit_pushup', 'archer_pushup'],
  }),
  E({
    id: 'archer_pushup', name: 'Archer Push-Up', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps', 'Front delts'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [6, 12], restSec: 120, stresses: ['wrists', 'shoulders'],
    cues: ['Very wide hands', 'Shift down toward one hand, other arm straight', 'Alternate sides; reps are per side', 'Body stays in one line'],
    alternatives: ['decline_pushup', 'pseudo_planche_pushup'],
  }),
  E({
    id: 'pseudo_planche_pushup', name: 'Pseudo-Planche Push-Up', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Front delts', 'Triceps'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [6, 12], restSec: 120, stresses: ['wrists', 'shoulders'],
    cues: ['Hands by your waist, fingers turned out', 'Lean shoulders well forward of hands', 'Keep the lean through every rep', 'Stop if wrists complain'],
    alternatives: ['archer_pushup', 'decline_pushup'],
  }),
  E({
    id: 'db_floor_press', name: 'Floor Press (dumbbells)', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps'], equipment: ['dumbbells'], loaded: true, compound: true,
    repRange: [12, 20], restSec: 75,
    cues: ['Lie on the floor, knees bent', 'Lower until upper arms touch the floor', 'Press up and slightly in', 'Wrist-friendly push-up swap'],
    alternatives: ['incline_pushup', 'pushup'],
  }),

  // ---------------- Vertical push ladder (home) ----------------
  E({
    id: 'pike_pushup', name: 'Pike Push-Up', pattern: 'v_push', region: 'upper',
    muscles: ['Shoulders', 'Triceps'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [6, 12], restSec: 90, stresses: ['wrists', 'shoulders'],
    cues: ['Hips high, body in an upside-down V', 'Lower the top of your head toward the floor', 'Head ends up in front of your hands', 'Press back up to the V'],
    alternatives: ['db_shoulder_press_light', 'elevated_pike_pushup'],
  }),
  E({
    id: 'elevated_pike_pushup', name: 'Feet-Elevated Pike Push-Up', pattern: 'v_push', region: 'upper',
    muscles: ['Shoulders', 'Triceps'], equipment: ['chair'], loaded: false, compound: true,
    repRange: [6, 12], restSec: 120, stresses: ['wrists', 'shoulders'],
    cues: ['Feet on a chair, hips stacked over shoulders', 'Lower your head to the floor in a triangle with your hands', 'Elbows stay over wrists', 'Press straight up'],
    alternatives: ['pike_pushup', 'wall_hspu_negative'],
  }),
  E({
    id: 'wall_hspu_negative', name: 'Wall Handstand Push-Up Negative', pattern: 'v_push', region: 'upper',
    muscles: ['Shoulders', 'Triceps'], equipment: ['bodyweight'], loaded: false, compound: true,
    repRange: [3, 6], restSec: 150, stresses: ['wrists', 'shoulders'],
    cues: ['Kick up to a handstand facing the wall', 'Lower your head to a pillow over 3–5 s', 'Come down and kick up again', 'Only once pike push-ups feel easy'],
    alternatives: ['elevated_pike_pushup'],
  }),
  E({
    id: 'db_shoulder_press_light', name: 'Seated Shoulder Press (light dumbbells)', pattern: 'v_push', region: 'upper',
    muscles: ['Shoulders', 'Triceps'], equipment: ['dumbbells'], loaded: true, compound: true,
    repRange: [12, 20], restSec: 75,
    cues: ['Sit tall, back supported', 'Start at ear height, palms forward', 'Press up without leaning back', 'Lower slowly, 3 s'],
    alternatives: ['pike_pushup'],
  }),

  // ---------------- Horizontal pull ladder (home) ----------------
  E({
    id: 'door_towel_row', name: 'Door Towel Row', pattern: 'h_pull', region: 'upper',
    muscles: ['Upper back', 'Lats', 'Biceps'], equipment: ['door'], loaded: false, compound: true,
    repRange: [10, 20], restSec: 75,
    cues: ['Towel around both door handles, door firmly shut toward you', 'Feet close to the door, lean back with straight arms', 'Pull your chest to the door, elbows back', 'Walk feet closer to make it harder'],
    alternatives: ['db_row_light', 'table_row_bent'],
  }),
  E({
    id: 'table_row_bent', name: 'Table Row (knees bent)', pattern: 'h_pull', region: 'upper',
    muscles: ['Upper back', 'Lats', 'Biceps'], equipment: ['table'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90,
    cues: ['Lie under a sturdy table, grip the edge', 'Knees bent, feet flat, hips up', 'Pull your chest to the edge', 'Check the table can take your weight first'],
    alternatives: ['door_towel_row', 'table_row'],
  }),
  E({
    id: 'table_row', name: 'Table Row (legs straight)', pattern: 'h_pull', region: 'upper',
    muscles: ['Upper back', 'Lats', 'Biceps'], equipment: ['table'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90,
    cues: ['Legs straight, heels on the floor', 'Body in one straight line', 'Squeeze shoulder blades at the top', 'Lower slowly'],
    alternatives: ['table_row_bent', 'feet_elevated_table_row'],
  }),
  E({
    id: 'feet_elevated_table_row', name: 'Feet-Elevated Table Row', pattern: 'h_pull', region: 'upper',
    muscles: ['Upper back', 'Lats', 'Biceps'], equipment: ['table', 'chair'], loaded: false, compound: true,
    repRange: [8, 15], restSec: 90,
    cues: ['Heels on a chair, body straight', 'Pull chest to the table edge', '1 s squeeze at the top', 'Slow 2 s lowering'],
    alternatives: ['table_row'],
  }),
  E({
    id: 'db_row_light', name: 'One-Arm Row (dumbbell, slow)', pattern: 'h_pull', region: 'upper',
    muscles: ['Lats', 'Upper back'], equipment: ['dumbbells'], loaded: true, compound: true,
    repRange: [12, 20], restSec: 60,
    cues: ['Hand and knee on a chair', 'Pull the dumbbell to your hip', '2 s squeeze at the top, 3 s down', 'Reps are per arm'],
    alternatives: ['door_towel_row'],
  }),

  // ---------------- Vertical pull ladder (needs a bar) ----------------
  E({
    id: 'pullup_negative', name: 'Pull-Up Negative', pattern: 'v_pull', region: 'upper',
    muscles: ['Lats', 'Biceps', 'Upper back'], equipment: ['pullup_bar'], loaded: false, compound: true,
    repRange: [4, 8], restSec: 120, stresses: ['elbows'],
    cues: ['Jump or step up so your chin is over the bar', 'Lower yourself over 4–5 seconds', 'Arms fully straight at the bottom', 'Reset and repeat'],
    alternatives: ['door_towel_row', 'chinup'],
  }),
  E({
    id: 'chinup', name: 'Chin-Up', pattern: 'v_pull', region: 'upper',
    muscles: ['Lats', 'Biceps'], equipment: ['pullup_bar'], loaded: false, compound: true,
    repRange: [5, 10], restSec: 120, stresses: ['elbows'],
    cues: ['Palms facing you, shoulder-width', 'Start from a dead hang', 'Pull chest toward the bar', 'Lower all the way'],
    alternatives: ['pullup_negative', 'pullup'],
  }),
  E({
    id: 'pullup', name: 'Pull-Up', pattern: 'v_pull', region: 'upper',
    muscles: ['Lats', 'Upper back', 'Biceps'], equipment: ['pullup_bar'], loaded: false, compound: true,
    repRange: [5, 10], restSec: 120, stresses: ['elbows', 'shoulders'],
    cues: ['Palms away, a bit wider than shoulders', 'Pull elbows down to your ribs', 'Chin clears the bar', 'No kipping'],
    alternatives: ['chinup', 'lat_pulldown'],
  }),

  // ---------------- Power Twister (fixed spring resistance) ----------------
  E({
    id: 'twister_chest_squeeze', name: 'Power Twister Chest Squeeze', pattern: 'chest', region: 'upper',
    muscles: ['Chest', 'Front delts', 'Triceps'], equipment: ['twister'], loaded: false, compound: false,
    repRange: [6, 12], restSec: 75, stresses: ['shoulders'],
    cues: ['Hold both handles in front of your chest, elbows slightly bent and high', 'Squeeze the ends together by pressing your arms in, like a hug', 'Hold the squeeze 1 s: feel the chest, not just the arms', 'Let it open slowly over 3 s; never let it snap back'],
    alternatives: ['pushup', 'deficit_pushup'],
  }),

  // ---------------- Light dumbbell accessories ----------------
  E({
    id: 'db_lateral_raise', name: 'Lateral Raise', pattern: 'shoulders', region: 'upper',
    muscles: ['Side delts'], equipment: ['dumbbells'], loaded: true, compound: false,
    repRange: [12, 20], restSec: 60,
    cues: ['Slight lean forward, soft elbows', 'Raise out to the sides to shoulder height', 'Lead with elbows, not hands', '3 s on the way down'],
    alternatives: ['pike_pushup'],
  }),
  E({
    id: 'db_curl', name: 'Dumbbell Curl', pattern: 'biceps', region: 'upper',
    muscles: ['Biceps'], equipment: ['dumbbells'], loaded: true, compound: false,
    repRange: [12, 20], restSec: 60,
    cues: ['Elbows pinned to your sides', 'Curl up and turn the pinky up', 'No swinging', '3 s on the way down'],
    alternatives: ['db_hammer_curl', 'chinup'],
  }),
  E({
    id: 'db_tempo_curl', name: 'Slow Curl (4 s down)', pattern: 'biceps', region: 'upper',
    muscles: ['Biceps'], equipment: ['dumbbells'], loaded: true, compound: false,
    repRange: [10, 15], restSec: 60,
    cues: ['Curl up in 1 s, squeeze 1 s at the top', 'Lower over a full 4 seconds', 'Elbows pinned, no swinging', 'Light weight, hard set: that is the point'],
    alternatives: ['db_curl', 'db_hammer_curl'],
  }),
  E({
    id: 'db_hammer_curl', name: 'Hammer Curl', pattern: 'biceps', region: 'upper',
    muscles: ['Biceps', 'Forearms'], equipment: ['dumbbells'], loaded: true, compound: false,
    repRange: [12, 20], restSec: 60, stresses: [],
    cues: ['Palms facing each other', 'Elbows stay still', 'Squeeze at the top', 'Slow lowering'],
    alternatives: ['db_curl'],
  }),
  E({
    id: 'chair_dip_bent', name: 'Chair Dip (knees bent)', pattern: 'triceps', region: 'upper',
    muscles: ['Triceps', 'Chest'], equipment: ['chair'], loaded: false, compound: false,
    repRange: [10, 20], restSec: 60, stresses: ['shoulders'],
    cues: ['Hands on a chair edge behind you', 'Feet flat, knees bent', 'Lower until elbows hit 90°, no deeper', 'Shoulders down, away from ears'],
    alternatives: ['db_overhead_extension', 'diamond_pushup'],
  }),
  E({
    id: 'chair_dip', name: 'Chair Dip (legs straight)', pattern: 'triceps', region: 'upper',
    muscles: ['Triceps', 'Chest'], equipment: ['chair'], loaded: false, compound: false,
    repRange: [10, 20], restSec: 60, stresses: ['shoulders'],
    cues: ['Legs straight, heels on the floor', 'Elbows point back, not out', 'Stop at 90°', 'Press to full lockout'],
    alternatives: ['chair_dip_bent', 'diamond_pushup'],
  }),
  E({
    id: 'diamond_pushup', name: 'Close-Grip Push-Up', pattern: 'triceps', region: 'upper',
    muscles: ['Triceps', 'Chest'], equipment: ['bodyweight'], loaded: false, compound: false,
    repRange: [8, 15], restSec: 75, stresses: ['wrists', 'elbows'],
    cues: ['Hands under your shoulders, close together', 'Elbows brush your ribs', 'Body in one line', 'Lockout hard at the top'],
    alternatives: ['chair_dip', 'db_overhead_extension'],
  }),
  E({
    id: 'db_overhead_extension', name: 'Overhead Triceps Extension', pattern: 'triceps', region: 'upper',
    muscles: ['Triceps'], equipment: ['dumbbells'], loaded: true, compound: false,
    repRange: [12, 20], restSec: 60, stresses: ['elbows'],
    cues: ['Hold one dumbbell with both hands overhead', 'Lower behind your head, elbows point up', 'Feel the stretch', 'Extend fully'],
    alternatives: ['chair_dip_bent', 'diamond_pushup'],
  }),

  // ---------------- Gym compounds ----------------
  E({
    id: 'back_squat', name: 'Back Squat', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes', 'Adductors'], equipment: ['barbell', 'rack'], loaded: true, compound: true, barbell: true,
    repRange: [6, 10], restSec: 150, stresses: ['knees', 'lower_back'],
    cues: ['Bar on upper back, grip tight', 'Big breath, brace your core', 'Sit down between your heels to at least parallel', 'Drive up, chest and hips together'],
    alternatives: ['goblet_squat', 'leg_press', 'bulgarian_split_squat'],
  }),
  E({
    id: 'goblet_squat', name: 'Goblet Squat', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['heavy_dumbbells'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 120, stresses: ['knees'],
    cues: ['Hold a dumbbell at your chest', 'Elbows inside the knees at the bottom', 'Chest up the whole way', 'Full depth, then stand tall'],
    alternatives: ['back_squat', 'leg_press'],
  }),
  E({
    id: 'leg_press', name: 'Leg Press', pattern: 'squat', region: 'lower',
    muscles: ['Quads', 'Glutes'], equipment: ['machine'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 120, stresses: ['knees'],
    cues: ['Feet mid-platform, shoulder-width', 'Lower until knees reach about 90°', 'Lower back stays on the pad', 'Don’t lock the knees hard'],
    alternatives: ['back_squat', 'goblet_squat'],
  }),
  E({
    id: 'romanian_deadlift', name: 'Romanian Deadlift', pattern: 'hinge', region: 'lower',
    muscles: ['Hamstrings', 'Glutes', 'Lower back'], equipment: ['barbell'], loaded: true, compound: true, barbell: true,
    repRange: [6, 10], restSec: 150, stresses: ['lower_back'],
    cues: ['Soft knees, bar against your thighs', 'Push hips back, bar slides down the legs', 'Back flat; stop below the knees', 'Squeeze glutes to stand'],
    alternatives: ['db_rdl', 'hip_thrust_barbell', 'deadlift'],
  }),
  E({
    id: 'deadlift', name: 'Deadlift', pattern: 'hinge', region: 'lower',
    muscles: ['Glutes', 'Hamstrings', 'Back'], equipment: ['barbell'], loaded: true, compound: true, barbell: true,
    repRange: [5, 8], restSec: 180, stresses: ['lower_back'],
    cues: ['Bar over mid-foot, shins close', 'Pull the slack out, chest up', 'Push the floor away', 'Lock hips and knees together'],
    alternatives: ['romanian_deadlift', 'db_rdl'],
  }),
  E({
    id: 'db_rdl', name: 'Dumbbell RDL', pattern: 'hinge', region: 'lower',
    muscles: ['Hamstrings', 'Glutes'], equipment: ['heavy_dumbbells'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 120, stresses: ['lower_back'],
    cues: ['Dumbbells in front of the thighs', 'Hips back, soft knees', 'Back flat, stretch the hamstrings', 'Stand tall and squeeze glutes'],
    alternatives: ['romanian_deadlift', 'hip_thrust_barbell'],
  }),
  E({
    id: 'hip_thrust_barbell', name: 'Barbell Hip Thrust', pattern: 'hinge', region: 'lower',
    muscles: ['Glutes', 'Hamstrings'], equipment: ['barbell', 'bench'], loaded: true, compound: true, barbell: true,
    repRange: [8, 12], restSec: 120,
    cues: ['Upper back on the bench, bar padded on hips', 'Chin tucked', 'Drive hips up to full lockout', 'Pause 1 s at the top'],
    alternatives: ['romanian_deadlift', 'hip_thrust_couch'],
  }),
  E({
    id: 'bench_press', name: 'Bench Press', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps', 'Front delts'], equipment: ['barbell', 'bench', 'rack'], loaded: true, compound: true, barbell: true,
    repRange: [6, 10], restSec: 150, stresses: ['shoulders'],
    cues: ['Eyes under the bar, shoulder blades pinched', 'Feet planted, slight arch', 'Touch the lower chest', 'Press up and slightly back'],
    alternatives: ['db_bench_press', 'pushup'],
  }),
  E({
    id: 'db_bench_press', name: 'Dumbbell Bench Press', pattern: 'h_push', region: 'upper',
    muscles: ['Chest', 'Triceps', 'Front delts'], equipment: ['heavy_dumbbells', 'bench'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 120,
    cues: ['Kick dumbbells up from the knees', 'Elbows about 45° from your body', 'Deep stretch at the bottom', 'Press up, don’t clank them together'],
    alternatives: ['bench_press', 'pushup'],
  }),
  E({
    id: 'barbell_row', name: 'Barbell Row', pattern: 'h_pull', region: 'upper',
    muscles: ['Upper back', 'Lats', 'Biceps'], equipment: ['barbell'], loaded: true, compound: true, barbell: true,
    repRange: [6, 10], restSec: 120, stresses: ['lower_back'],
    cues: ['Hinge to about 45°, back flat', 'Pull the bar to your belly button', 'Squeeze shoulder blades', 'No jerking the torso'],
    alternatives: ['db_row', 'cable_row'],
  }),
  E({
    id: 'db_row', name: 'One-Arm Dumbbell Row', pattern: 'h_pull', region: 'upper',
    muscles: ['Lats', 'Upper back'], equipment: ['heavy_dumbbells', 'bench'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 90,
    cues: ['Hand and knee on the bench', 'Pull the dumbbell to your hip', 'Don’t rotate the torso', 'Reps are per arm'],
    alternatives: ['barbell_row', 'cable_row'],
  }),
  E({
    id: 'cable_row', name: 'Seated Cable Row', pattern: 'h_pull', region: 'upper',
    muscles: ['Upper back', 'Lats'], equipment: ['cable'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 90,
    cues: ['Sit tall, slight knee bend', 'Pull the handle to your stomach', 'Shoulders back and down', 'Let the shoulder blades stretch forward'],
    alternatives: ['barbell_row', 'db_row'],
  }),
  E({
    id: 'lat_pulldown', name: 'Lat Pulldown', pattern: 'v_pull', region: 'upper',
    muscles: ['Lats', 'Biceps'], equipment: ['cable'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 90,
    cues: ['Grip a bit wider than shoulders', 'Lean back slightly, chest up', 'Pull the bar to your upper chest', 'Control it back up to full stretch'],
    alternatives: ['pullup', 'chinup'],
  }),
  E({
    id: 'overhead_press', name: 'Overhead Press', pattern: 'v_push', region: 'upper',
    muscles: ['Shoulders', 'Triceps'], equipment: ['barbell', 'rack'], loaded: true, compound: true, barbell: true,
    repRange: [6, 10], restSec: 150, stresses: ['shoulders', 'lower_back'],
    cues: ['Bar on front shoulders, grip just outside them', 'Squeeze glutes, ribs down', 'Press straight up, head moves through', 'Lock out overhead'],
    alternatives: ['db_shoulder_press', 'pike_pushup'],
  }),
  E({
    id: 'db_shoulder_press', name: 'Dumbbell Shoulder Press', pattern: 'v_push', region: 'upper',
    muscles: ['Shoulders', 'Triceps'], equipment: ['heavy_dumbbells', 'bench'], loaded: true, compound: true,
    repRange: [8, 12], restSec: 120, stresses: ['shoulders'],
    cues: ['Seated, back supported', 'Start at ear height', 'Press up without arching', 'Lower under control'],
    alternatives: ['overhead_press', 'pike_pushup'],
  }),
  E({
    id: 'leg_curl', name: 'Lying Leg Curl', pattern: 'hamstring', region: 'lower',
    muscles: ['Hamstrings'], equipment: ['machine'], loaded: true, compound: false,
    repRange: [10, 15], restSec: 75,
    cues: ['Pad just above the heels', 'Hips stay down on the bench', 'Curl all the way up', '3 s on the way down'],
    alternatives: ['slider_leg_curl', 'db_rdl'],
  }),
  E({
    id: 'cable_pushdown', name: 'Cable Triceps Pushdown', pattern: 'triceps', region: 'upper',
    muscles: ['Triceps'], equipment: ['cable'], loaded: true, compound: false,
    repRange: [10, 15], restSec: 60,
    cues: ['Elbows pinned to your sides', 'Push down to full lockout', 'Only forearms move', 'Slow on the way up'],
    alternatives: ['db_overhead_extension', 'diamond_pushup'],
  }),
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e]),
);

export function getExercise(id: string): Exercise {
  const e = EXERCISE_BY_ID[id];
  if (!e) throw new Error(`Unknown exercise: ${id}`);
  return e;
}

// ---------------------------------------------------------------------------
// Progression ladders: easiest → hardest. Bodyweight exercises progress by
// moving one step up once you hit the top of the rep range on all sets.
// ---------------------------------------------------------------------------

export const LADDERS: Record<string, string[]> = {
  squat: ['chair_squat', 'tempo_squat', 'split_squat', 'bulgarian_split_squat', 'db_bulgarian_split_squat', 'skater_squat', 'pistol_squat'],
  single_leg: ['reverse_lunge', 'step_up'],
  hinge: ['glute_bridge', 'hip_thrust_couch', 'single_leg_glute_bridge', 'single_leg_hip_thrust'],
  hamstring: ['slider_leg_curl'],
  calves: ['calf_raise', 'single_leg_calf_raise'],
  h_push: ['incline_pushup', 'pushup', 'deficit_pushup', 'decline_pushup', 'archer_pushup', 'pseudo_planche_pushup'],
  v_push: ['pike_pushup', 'elevated_pike_pushup', 'wall_hspu_negative'],
  h_pull: ['door_towel_row', 'table_row_bent', 'table_row', 'feet_elevated_table_row'],
  v_pull: ['pullup_negative', 'chinup', 'pullup'],
  triceps: ['chair_dip_bent', 'chair_dip', 'diamond_pushup'],
  // Light-dumbbell exercises: when weight runs out, move to the next one.
  biceps: ['db_curl', 'db_tempo_curl'],
};

export function ladderOf(exerciseId: string): { key: string; index: number } | null {
  for (const [key, steps] of Object.entries(LADDERS)) {
    const index = steps.indexOf(exerciseId);
    if (index >= 0) return { key, index };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Availability: what the user's equipment and injuries allow.
// ---------------------------------------------------------------------------

export function ownedEquipment(p: Profile): Set<Equip> {
  const eq = p.equipment;
  const owned = new Set<Equip>(['bodyweight', 'chair', 'door']);
  if (eq.powerTwister) owned.add('twister');
  if (eq.mode === 'gym') {
    (['table', 'pullup_bar', 'dumbbells', 'heavy_dumbbells', 'barbell', 'rack', 'bench', 'cable', 'machine'] as Equip[])
      .forEach((x) => owned.add(x));
    return owned;
  }
  if (eq.pullupBar) owned.add('pullup_bar');
  if (eq.table) owned.add('table');
  if (eq.mode === 'home_dumbbells' && eq.dumbbellsKg.length > 0) {
    owned.add('dumbbells');
    if (Math.max(...eq.dumbbellsKg) >= 12) owned.add('heavy_dumbbells');
  }
  return owned;
}

export function isAvailable(ex: Exercise, p: Profile): boolean {
  const owned = ownedEquipment(p);
  if (!ex.equipment.every((x) => owned.has(x))) return false;
  if (p.avoidExerciseIds.includes(ex.id)) return false;
  if ((ex.stresses ?? []).some((s: Injury) => p.injuries.includes(s))) return false;
  return true;
}

/** Available alternatives for the one-tap swap, best first. Includes same-pattern exercises. */
export function swapOptions(exerciseId: string, p: Profile): Exercise[] {
  const ex = getExercise(exerciseId);
  const listed = ex.alternatives.map(getExercise);
  const samePattern = EXERCISES.filter((e) => e.pattern === ex.pattern && e.id !== ex.id);
  const seen = new Set<string>();
  return [...listed, ...samePattern].filter((e) => {
    if (seen.has(e.id) || !isAvailable(e, p)) return false;
    seen.add(e.id);
    return true;
  });
}

export function exercisesForPattern(pattern: Pattern): Exercise[] {
  return EXERCISES.filter((e) => e.pattern === pattern);
}
