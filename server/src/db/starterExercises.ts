import type { Db } from './index.js';
import { exercises } from './schema.js';

export interface StarterExercise {
  name: string;
  description: string;
  /** Beginner-friendly default work time; workouts can override it per entry. */
  durationSeconds: number;
}

/**
 * A no-equipment starter library: warm-up/cardio, lower body, upper body, core, and cool-down.
 * Descriptions are short setup + form cues based on widely published guidance (e.g. ACE, NHS).
 */
export const STARTER_EXERCISES: StarterExercise[] = [
  // Warm-up and cardio
  {
    name: 'Jumping jacks',
    description:
      'Stand with feet together and arms at your sides. Jump your feet out wider than your hips while raising your arms overhead, then jump back to the start. Land softly on the balls of your feet with knees slightly bent.',
    durationSeconds: 30,
  },
  {
    name: 'High knees',
    description:
      'Run in place, driving each knee up to about hip height. Pump your arms, stay on the balls of your feet and keep your chest tall. Slow it to a march for a lower-impact version.',
    durationSeconds: 30,
  },
  {
    name: 'Butt kicks',
    description:
      'Jog in place, kicking each heel up toward your glutes. Keep your knees pointing down, your torso upright and your arms swinging naturally.',
    durationSeconds: 30,
  },
  {
    name: 'Arm circles',
    description:
      'Stand tall with arms straight out to the sides at shoulder height. Make small circles, gradually getting bigger. Switch direction halfway through.',
    durationSeconds: 30,
  },
  {
    name: 'Mountain climbers',
    description:
      'Start in a high plank with hands under shoulders. Drive one knee toward your chest, then quickly switch legs, as if running. Keep your hips level with your shoulders and your core tight.',
    durationSeconds: 30,
  },
  {
    name: 'Burpees',
    description:
      'From standing, squat and place your hands on the floor, jump your feet back into a plank, then jump them back to your hands and leap up with arms overhead. Step back and forward instead of jumping to make it easier.',
    durationSeconds: 30,
  },
  {
    name: 'Skaters',
    description:
      'Leap sideways onto your right foot, sweeping your left leg behind you and swinging your arms across, then leap to the left. Land softly with a bent knee and keep your chest up.',
    durationSeconds: 30,
  },
  {
    name: 'Inchworms',
    description:
      'From standing, hinge at the hips and place your hands on the floor. Walk your hands out to a high plank, pause, then walk your feet up to your hands and stand. Bend your knees as much as you need.',
    durationSeconds: 40,
  },

  // Lower body
  {
    name: 'Bodyweight squats',
    description:
      'Stand with feet shoulder-width apart, toes slightly out. Push your hips back and bend your knees as if sitting in a chair, until your thighs are about parallel to the floor. Keep your chest up and knees tracking over your toes, then drive through your heels to stand.',
    durationSeconds: 40,
  },
  {
    name: 'Jump squats',
    description:
      'Lower into a squat, then explode upward into a jump. Land softly with bent knees and go straight into the next squat. Swap for regular squats if you need a lower-impact option.',
    durationSeconds: 30,
  },
  {
    name: 'Reverse lunges',
    description:
      'Step one foot back and lower until both knees are bent to about 90 degrees, front knee over the ankle and back knee just above the floor. Push through the front heel to return, then alternate legs.',
    durationSeconds: 40,
  },
  {
    name: 'Side lunges',
    description:
      'Take a wide step to one side, bend that knee and push your hips back while keeping the other leg straight. Keep both feet flat and your chest up, then push back to centre and alternate sides.',
    durationSeconds: 40,
  },
  {
    name: 'Glute bridges',
    description:
      'Lie on your back with knees bent and feet flat, hip-width apart. Squeeze your glutes and lift your hips until your body forms a straight line from shoulders to knees. Pause, then lower with control.',
    durationSeconds: 40,
  },
  {
    name: 'Wall sit',
    description:
      'Lean your back against a wall and slide down until your knees are bent to about 90 degrees, ankles under knees. Hold, keeping your back flat against the wall and your weight in your heels.',
    durationSeconds: 45,
  },
  {
    name: 'Calf raises',
    description:
      'Stand with feet hip-width apart, holding a wall or chair for balance if needed. Rise onto the balls of your feet as high as you can, pause, then lower slowly.',
    durationSeconds: 30,
  },

  // Upper body
  {
    name: 'Push-ups',
    description:
      'Start in a high plank with hands slightly wider than your shoulders. Lower your chest toward the floor, elbows at about 45 degrees to your body, then press back up. Keep a straight line from head to heels.',
    durationSeconds: 30,
  },
  {
    name: 'Knee push-ups',
    description:
      'A push-up with your knees on the floor. Keep a straight line from head to knees, lower your chest toward the floor, then press back up. A good stepping stone to full push-ups.',
    durationSeconds: 30,
  },
  {
    name: 'Tricep dips',
    description:
      'Sit on the edge of a sturdy chair or bench, hands gripping the edge beside your hips. Slide forward off the seat and bend your elbows straight back to lower your body, then press up. Keep your shoulders down, away from your ears.',
    durationSeconds: 30,
  },
  {
    name: 'Pike push-ups',
    description:
      'From a downward-dog shape with hips high, bend your elbows to lower the top of your head toward the floor between your hands, then press back up. Targets the shoulders.',
    durationSeconds: 30,
  },
  {
    name: 'Superman',
    description:
      'Lie face down with arms stretched overhead. Lift your arms, chest and legs a few centimetres off the floor by squeezing your back and glutes. Keep your neck neutral by looking at the floor, hold briefly, then lower.',
    durationSeconds: 30,
  },

  // Core
  {
    name: 'Plank',
    description:
      'Rest on your forearms with elbows under shoulders and legs extended. Keep a straight line from head to heels: squeeze your glutes, brace your core and don’t let your hips sag or pike. Breathe steadily. Drop to your knees to make it easier.',
    durationSeconds: 45,
  },
  {
    name: 'Side plank (left)',
    description:
      'Lie on your left side, propped on your left forearm with the elbow under your shoulder. Lift your hips so your body forms a straight line from head to feet, and hold. Bend your knees to make it easier.',
    durationSeconds: 30,
  },
  {
    name: 'Side plank (right)',
    description:
      'Lie on your right side, propped on your right forearm with the elbow under your shoulder. Lift your hips so your body forms a straight line from head to feet, and hold. Bend your knees to make it easier.',
    durationSeconds: 30,
  },
  {
    name: 'Dead bug',
    description:
      'Lie on your back with arms pointing to the ceiling and knees bent at 90 degrees above your hips. Slowly lower your opposite arm and leg toward the floor while pressing your lower back into the floor, then return and switch sides.',
    durationSeconds: 40,
  },
  {
    name: 'Bird dog',
    description:
      'On hands and knees, with hands under shoulders and knees under hips, extend your opposite arm and leg until they are level with your back. Keep your hips square, pause, then return and switch sides.',
    durationSeconds: 40,
  },
  {
    name: 'Bicycle crunches',
    description:
      'Lie on your back with hands lightly behind your head and legs lifted. Bring one elbow toward the opposite knee while extending the other leg, then switch in a pedalling motion. Rotate from your torso and don’t pull on your neck.',
    durationSeconds: 30,
  },
  {
    name: 'Russian twists',
    description:
      'Sit with knees bent, lean back slightly with a long spine, and lift your feet if you can. Clasp your hands and rotate your torso to touch the floor beside one hip, then the other.',
    durationSeconds: 30,
  },
  {
    name: 'Leg raises',
    description:
      'Lie on your back with legs straight and hands under your hips. Keeping your lower back pressed down, raise your legs to vertical, then lower them slowly without letting them touch the floor.',
    durationSeconds: 30,
  },
  {
    name: 'Flutter kicks',
    description:
      'Lie on your back with hands under your hips and legs straight, lifted a few centimetres off the floor. Kick your legs up and down in small, quick alternating movements, keeping your lower back on the floor.',
    durationSeconds: 30,
  },
  {
    name: 'Hollow body hold',
    description:
      'Lie on your back, press your lower back into the floor, and lift your shoulders and straight legs off the floor with arms reaching past your head. Hold the banana shape. Bend your knees or bring your arms forward to make it easier.',
    durationSeconds: 30,
  },
  {
    name: 'Abdominal crunches',
    description:
      'Lie on your back with knees bent, feet flat and hands lightly behind your head or crossed on your chest. Curl your head and shoulder blades off the floor by tightening your abs, pause, then lower slowly. Keep your chin off your chest and don’t pull on your neck.',
    durationSeconds: 30,
  },
  {
    name: 'Reverse crunches',
    description:
      'Lie on your back with arms by your sides and knees bent at 90 degrees above your hips. Use your lower abs to curl your hips off the floor and draw your knees toward your chest, then lower your hips slowly. Avoid swinging your legs for momentum.',
    durationSeconds: 30,
  },
  {
    name: 'Heel touches',
    description:
      'Lie on your back with knees bent and feet flat, a little wider than hip-width. Lift your shoulders slightly off the floor and crunch sideways to tap your right heel with your right hand, then your left heel with your left hand. Keep your shoulders lifted throughout.',
    durationSeconds: 30,
  },
  {
    name: 'Bicycle kicks',
    description:
      'Lie on your back with hands under your hips and shoulders relaxed on the floor. Lift your legs and pedal them in a slow, controlled cycling motion, fully extending each leg as the other bends. Keep your lower back pressed into the floor.',
    durationSeconds: 30,
  },
  {
    name: 'Vertical leg crunches',
    description:
      'Lie on your back with legs extended straight up toward the ceiling, ankles crossed or together. Reach your hands toward your toes, curling your shoulders off the floor, then lower with control. Keep your legs still and vertical.',
    durationSeconds: 30,
  },
  {
    name: 'Single leg V-ups',
    description:
      'Lie on your back with legs straight and arms overhead. Lift one straight leg while curling your torso up to reach both hands toward that foot, then lower and switch legs. Keep the other leg straight and just off or resting on the floor.',
    durationSeconds: 30,
  },
  {
    name: 'V-sit hold',
    description:
      'Sit on the floor, lean back slightly with a long spine and lift your legs so your body forms a V, balancing on your sitting bones. Reach your arms forward and hold. Bend your knees to make it easier.',
    durationSeconds: 30,
  },
  {
    name: 'Plank with hip twists',
    description:
      'From a forearm plank, rotate your hips to lower one hip toward the floor, return through centre, then dip the other side. Keep your shoulders over your elbows and move with control, not momentum.',
    durationSeconds: 30,
  },
  {
    name: 'Standing pike crunches',
    description:
      'Stand tall with arms overhead. Kick one straight leg up in front of you while bringing the opposite hand down to meet your toes, crunching your abs. Return to standing and alternate sides. Only kick as high as you can keep the leg straight.',
    durationSeconds: 30,
  },
  {
    name: 'Standing bicycle crunches',
    description:
      'Stand with feet hip-width apart and hands lightly behind your head. Lift one knee toward your chest while twisting to bring the opposite elbow toward it, then return and alternate sides. Keep your chest up and stand on a slightly bent supporting knee.',
    durationSeconds: 30,
  },

  // Cool-down and mobility
  {
    name: 'Cat-cow',
    description:
      'On hands and knees, inhale as you drop your belly and lift your chest and tailbone (cow), then exhale as you round your spine toward the ceiling and tuck your chin (cat). Move slowly with your breath.',
    durationSeconds: 40,
  },
  {
    name: 'Cobra stretch',
    description:
      'Lie face down with hands under your shoulders. Gently press up to lift your chest, keeping your hips on the floor and your elbows slightly bent. Relax your shoulders away from your ears and stop if you feel any pinching in your lower back.',
    durationSeconds: 30,
  },
  {
    name: 'Downward dog',
    description:
      'From hands and knees, tuck your toes and lift your hips up and back into an upside-down V. Press the floor away, lengthen your spine and let your heels sink toward the floor. Bend your knees if your hamstrings are tight.',
    durationSeconds: 30,
  },
  {
    name: 'Child’s pose',
    description:
      'Kneel, sit back on your heels and fold forward, resting your forehead on the floor with arms stretched in front or by your sides. Breathe deeply and let your back relax.',
    durationSeconds: 45,
  },
  {
    name: 'Standing hamstring stretch',
    description:
      'Place one heel on a low step with the leg straight and toes up. Keeping your back straight, hinge forward at the hips until you feel a stretch behind the thigh. Switch legs halfway through.',
    durationSeconds: 40,
  },
  {
    name: 'Kneeling hip flexor stretch',
    description:
      'Kneel on one knee with the other foot flat in front. Tuck your pelvis, squeeze the glute of the kneeling leg and shift your hips gently forward until you feel a stretch at the front of the hip. Switch sides halfway through.',
    durationSeconds: 40,
  },
  {
    name: 'Pigeon stretch (left)',
    description:
      'From hands and knees, bring your left knee forward behind your left wrist with the shin angled across your body, and slide your right leg straight back. Square your hips, then stay upright or fold forward over the front leg. Ease off if you feel any pain in the knee.',
    durationSeconds: 45,
  },
  {
    name: 'Pigeon stretch (right)',
    description:
      'From hands and knees, bring your right knee forward behind your right wrist with the shin angled across your body, and slide your left leg straight back. Square your hips, then stay upright or fold forward over the front leg. Ease off if you feel any pain in the knee.',
    durationSeconds: 45,
  },
];

/** Inserts any starter exercises whose names aren't taken yet (case-insensitive). Existing rows are left alone. */
export function seedStarterExercises(db: Db, now = Date.now()): { added: number; skipped: number } {
  return db.transaction((tx) => {
    let added = 0;
    for (const e of STARTER_EXERCISES) {
      const result = tx
        .insert(exercises)
        .values({ ...e, createdAt: now, updatedAt: now })
        .onConflictDoNothing({ target: exercises.name })
        .run();
      added += result.changes;
    }
    return { added, skipped: STARTER_EXERCISES.length - added };
  });
}
