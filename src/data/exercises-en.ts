// Bản tiếng Anh cho nội dung bài tập (tóm tắt, các bước, lỗi hay gặp, gợi ý camera, nhóm cơ).
// Khoá là id bài và chữ Việt gốc trong exercises.ts. Thiếu bản dịch thì giao diện EN dùng chữ Việt,
// nên tests/data/exercises-en.test.ts kiểm tra đủ mọi bài và mọi nhãn.

export interface ExerciseEn {
  summary: string;
  steps: string[];
  mistakes: string[];
}

export const MUSCLE_EN: Record<string, string> = {
  "Bẫy": "Traps",
  "Bắp chân": "Calves",
  "Bụng": "Abs",
  "Bụng dưới": "Lower abs",
  "Bụng thẳng": "Rectus abdominis",
  "Bụng trên": "Upper abs",
  "Bụng xiên": "Obliques",
  "Chân": "Legs",
  "Chóp xoay": "Rotator cuff",
  "Cơ cánh tay": "Upper arm",
  "Cơ dựng sống": "Erector spinae",
  "Cơ gập hông": "Hip flexors",
  "Cơ hai đầu": "Biceps",
  "Cơ hai đầu tay": "Biceps",
  "Cơ răng trước": "Serratus anterior",
  "Cơ tam đầu": "Triceps",
  "Cơ thang": "Traps",
  "Cơ thang dưới": "Lower traps",
  "Cơ xoay vai": "Shoulder rotators",
  "Cẳng tay": "Forearms",
  "Cẳng tay trước": "Front forearms",
  "Cổ": "Neck",
  "Cổ chân": "Ankles",
  "Cột sống": "Spine",
  "Hông": "Hips",
  "Hông gập": "Hip flexors",
  "Hông ngoài": "Outer hips",
  "Lưng": "Back",
  "Lưng dưới": "Lower back",
  "Lưng giữa": "Mid back",
  "Lưng trên": "Upper back",
  "Lưng xô": "Lats",
  "Mông": "Glutes",
  "Mông giữa": "Glute medius",
  "Ngực": "Chest",
  "Ngực dưới": "Lower chest",
  "Ngực trên": "Upper chest",
  "Thân": "Core",
  "Thân dưới": "Lower body",
  "Thân trên": "Upper body",
  "Thân trước": "Front core",
  "Thăng bằng": "Balance",
  "Tim mạch": "Cardio",
  "Toàn thân": "Full body",
  "Vai": "Shoulders",
  "Vai giữa": "Side delts",
  "Vai sau": "Rear delts",
  "Vai trước": "Front delts",
  "Xô lưng": "Lats",
  "Đùi": "Thighs",
  "Đùi sau": "Hamstrings",
  "Đùi trong": "Inner thighs",
  "Đùi trước": "Quads",
};

export const CAMERA_TIP_EN: Record<string, string> = {
  "Đặt camera chính diện hoặc nhìn ngang, thấy rõ khuỷu tay và cổ tay.": "Place the camera front-on or from the side, so your elbows and wrists are clearly visible.",
  "Đặt camera chính diện, thấy rõ cả hai bên thân và hai tay hoặc hai chân.": "Place the camera front-on, so both sides of your body and both arms or legs are visible.",
  "Đặt camera chính diện, thấy rõ cả hai tay (hoặc hai chân) và toàn thân.": "Place the camera front-on, so both arms (or both legs) and your whole body are visible.",
  "Nằm nghiêng, đặt camera nhìn ngang, thấy rõ vai, hông và cổ chân.": "Lie on your side and place the camera from the side, so your shoulders, hips and ankles are visible.",
  "Đặt camera nhìn ngang sát sàn, thấy rõ cả thân từ vai đến cổ chân.": "Place the camera low from the side, so your whole body from shoulders to ankles is visible.",
  "Đặt camera nhìn ngang, thấy rõ cả thân và tay.": "Place the camera from the side, so your torso and arms are visible.",
  "Đặt camera nhìn ngang, thấy rõ vai, khuỷu và cổ tay; máy hoặc tạ có thể che một phần tay.": "Place the camera from the side, so your shoulders, elbows and wrists are visible. The machine or weights may hide part of your arm.",
  "Đặt camera nhìn ngang, thấy rõ cả người từ vai đến cổ chân và ghế phía sau.": "Place the camera from the side, so your whole body from shoulders to ankles and the chair behind you are visible.",
  "Đặt camera nhìn ngang khi quỳ, thấy rõ lưng, hông và chân.": "Place the camera from the side while you kneel, so your back, hips and legs are visible.",
  "Đặt camera chính diện, thấy rõ cả hai tay và thân trên.": "Place the camera front-on, so both arms and your upper body are visible.",
  "Đặt camera nhìn ngang, thấy rõ vai, hông, gối và tay.": "Place the camera from the side, so your shoulders, hips, knees and arms are visible.",
  "Đặt camera nhìn từ đầu hoặc chân giường, thấy rõ tay, hông và gối.": "Place the camera at the head or foot of the bed, so your arms, hips and knees are visible.",
  "Đặt camera nhìn ngang, thấy rõ vai, hông, gối và cổ chân.": "Place the camera from the side, so your shoulders, hips, knees and ankles are visible.",
  "Đặt camera nhìn ngang, thấy rõ vai, khuỷu và cổ tay.": "Place the camera from the side, so your shoulders, elbows and wrists are visible.",
  "Đặt camera nhìn ngang, thấy rõ tay, vai và ghế.": "Place the camera from the side, so your arms, shoulders and the chair are visible.",
  "Đặt camera nhìn ngang khi nằm, thấy rõ cánh tay và thân.": "Place the camera from the side while you lie down, so your arms and torso are visible.",
  "Đặt camera chính diện, thấy rõ cả hai chân và thân.": "Place the camera front-on, so both legs and your torso are visible.",
  "Đặt camera nhìn ngang, thấy rõ vai, khuỷu, cổ tay và hông.": "Place the camera from the side, so your shoulders, elbows, wrists and hips are visible.",
  "Đặt camera chính diện, thấy rõ hai chân và cả thân.": "Place the camera front-on, so both legs and your whole torso are visible.",
  "Đặt camera chính diện, thấy rõ hai chân và thân.": "Place the camera front-on, so both legs and your torso are visible.",
  "Đặt camera nhìn ngang, thấy rõ cả người từ vai đến cổ chân.": "Place the camera from the side, so your whole body from shoulders to ankles is visible.",
  "Đặt camera nhìn ngang khi nằm, thấy rõ vai, hông và đầu gối.": "Place the camera from the side while you lie down, so your shoulders, hips and knees are visible.",
  "Đặt camera nhìn ngang, thấy rõ chân sau và gót.": "Place the camera from the side, so your back leg and heel are visible.",
  "Đặt camera nhìn ngang khi nằm, thấy rõ hông và chân.": "Place the camera from the side while you lie down, so your hips and legs are visible.",
  "Đặt camera nhìn ngang khi nằm sấp, thấy rõ cả thân.": "Place the camera from the side while you lie face down, so your whole body is visible.",
  "Đặt camera nhìn ngang, thấy rõ bục và cả người từ vai đến cổ chân.": "Place the camera from the side, so the box and your whole body from shoulders to ankles are visible.",
  "Đặt camera nhìn ngang từ phía chân đang nâng, thấy rõ vai, hông và gối.": "Place the camera from the side of the lifted leg, so your shoulders, hips and knees are visible.",
};

export const EXERCISE_EN: Record<string, ExerciseEn> = {
  squat: {
    summary: "The foundation exercise for legs and glutes, using only your bodyweight.",
    steps: ["Stand with feet shoulder-width apart, toes turned out slightly.", "Push your hips back and bend your knees until your thighs are close to parallel with the floor.", "Stand up, keep your back straight and push through your heels."],
    mistakes: ["Knees caving in as you stand up.", "Rounding your lower back at the bottom."],
  },
  pushup: {
    summary: "A basic exercise for chest, shoulders and triceps.",
    steps: ["Hands slightly wider than shoulders, body in one straight line from head to heels.", "Bend your elbows and lower your chest close to the floor, elbows about 45° from your body.", "Push back up until your arms are straight."],
    mistakes: ["Hips sagging towards the floor.", "Elbows flaring out to 90° from your body."],
  },
  lunge: {
    summary: "Builds legs and balance through a forward stepping movement.",
    steps: ["Step one leg forward, at a comfortable distance.", "Lower your hips straight down until both knees are bent about 90°.", "Push off the front leg to stand, then switch legs."],
    mistakes: ["Front knee going well past your toes.", "Leaning your torso forward."],
  },
  "glute-bridge": {
    summary: "Trains the glutes directly, with less stress on the back and knees.",
    steps: ["Lie on your back with knees bent and feet flat on the floor.", "Squeeze your glutes and lift your hips until your body forms a straight line from shoulders to knees.", "Hold for 1–2 seconds, then lower slowly."],
    mistakes: ["Lifting with your lower back instead of your glutes.", "Lifting your hips too high so your back arches."],
  },
  "wall-sit": {
    summary: "Hold a seated position to build thigh endurance.",
    steps: ["Press your back flat against the wall, feet about 60 cm out from it.", "Slide down until your thighs are parallel to the floor, knees directly above your ankles.", "Hold the position and keep breathing steadily."],
    mistakes: ["Knee pain from placing your feet too close or sitting too low.", "Your back coming away from the wall."],
  },
  "calf-raise": {
    summary: "A simple calf exercise you can do anytime.",
    steps: ["Stand tall, feet hip-width apart, lightly holding a wall for balance.", "Raise your heels as high as you can.", "Lower your heels slowly, without letting them fully touch the floor."],
    mistakes: ["Bouncing up quickly.", "Shifting your weight to the outer edge of your feet."],
  },
  plank: {
    summary: "Hold a straight body to work your abs and core.",
    steps: ["Rest on your forearms and toes, elbows directly under your shoulders.", "Brace your abs and glutes so your body forms one straight line.", "Hold for 20–60 seconds and keep breathing."],
    mistakes: ["Hips sagging towards the floor.", "Holding your breath during the hold."],
  },
  crunch: {
    summary: "A basic exercise for the upper abs.",
    steps: ["Lie on your back, knees bent, hands resting lightly behind your head.", "Curl up so your shoulders lift about 5–10 cm off the floor.", "Lower yourself slowly back to the starting position."],
    mistakes: ["Pulling on your neck with your hands instead of using your abs.", "Lifting too high and straining your lower back."],
  },
  "mountain-climber": {
    summary: "Combines core work with a raised heart rate, suited to high-intensity training.",
    steps: ["Get into a push-up position, arms straight and shoulders directly above your hands.", "Drive one knee towards your chest, then quickly switch legs.", "Keep your hips low and your body straight throughout."],
    mistakes: ["Hips higher than your shoulders.", "Knees touching the floor many times."],
  },
  "jumping-jack": {
    summary: "A warm-up that raises your body temperature with a steady rhythm.",
    steps: ["Stand tall with feet together and arms by your sides.", "Jump your feet wider than shoulder-width and raise your arms overhead.", "Jump back to the starting position and keep a steady rhythm."],
    mistakes: ["Landing too hard and straining your knee joints.", "Not raising your arms high enough."],
  },
  burpee: {
    summary: "A full-body combination that burns energy fast.",
    steps: ["Stand tall, squat down and place both hands on the floor.", "Kick your feet back into a push-up position, optionally lowering your body.", "Jump your feet back towards your hands, stand up and jump."],
    mistakes: ["Your back rounding as you move into the squat.", "Rushing and skipping good form."],
  },
  superman: {
    summary: "Strengthens the lower back and erector spinae.",
    steps: ["Lie face down with both arms stretched out in front of you.", "Lift your arms, chest and legs off the floor at the same time.", "Hold for 2 seconds, then lower slowly."],
    mistakes: ["Tilting your head back to lift it.", "Lifting too high and straining your lower back."],
  },
  "dumbbell-row": {
    summary: "A back exercise that uses one dumbbell and a bench.",
    steps: ["Rest one hand and one knee on a bench, back parallel to the floor.", "Pull the dumbbell up towards your hip, keeping your elbow close to your body.", "Lower the dumbbell slowly and fully straighten your arm."],
    mistakes: ["Twisting your torso as you pull.", "Using momentum to swing the weight up."],
  },
  "dumbbell-floor-press": {
    summary: "A chest press lying on the floor, which protects the shoulder joint.",
    steps: ["Lie on your back with the dumbbells beside your chest, palms facing in.", "Press the dumbbells straight up above your chest.", "Lower slowly until your elbows touch the floor."],
    mistakes: ["Wrists bending backwards as you press.", "Pressing the weights off to one side."],
  },
  "pike-pushup": {
    summary: "A push-up variation that targets the shoulders.",
    steps: ["Get into a push-up position, walk your feet towards your hands so your hips rise into an inverted V.", "Bend your elbows and lower your head towards the floor.", "Push back up to the starting position."],
    mistakes: ["Hips too low, which turns it into a regular push-up.", "Head stopping too far from your hands."],
  },
  "bicep-curl": {
    summary: "A front-arm curl to build arm strength and size.",
    steps: ["Stand tall, elbows at your sides, holding the weight with palms facing up.", "Curl the weight up towards your shoulders, keeping your elbows still.", "Lower the weight slowly until your arms are straight."],
    mistakes: ["Swinging your elbows forward to make the curl easier.", "Leaning back to pull the weight up."],
  },
  "overhead-press": {
    summary: "Presses a weight overhead to develop the shoulders.",
    steps: ["Stand tall, holding the weight at shoulder height, elbows slightly lower than your hands.", "Press the weight straight up overhead until your arms are fully extended.", "Lower the weight slowly back to your shoulders."],
    mistakes: ["Arching your back too much to press.", "Pressing the two hands unevenly."],
  },
  "lateral-raise": {
    summary: "Trains the side delts for broader shoulders, with light loads.",
    steps: ["Stand tall with light weights at your sides, elbows slightly bent.", "Raise your arms out to the sides until they are level with your shoulders.", "Lower slowly back to the starting position."],
    mistakes: ["Raising your arms above shoulder height.", "Using body momentum to lift the weights."],
  },
  "romanian-deadlift": {
    summary: "A hip hinge that keeps your back straight to train the hamstrings and glutes.",
    steps: ["Stand tall, feet hip-width apart, knees slightly bent and fixed.", "Push your hips back and fold your torso forward, keeping your back straight.", "Stand back up by squeezing your glutes and driving your hips forward."],
    mistakes: ["Bending your knees so much it becomes a squat.", "Rounding your back as you lower."],
  },
  "donkey-kick": {
    summary: "Trains the glutes by kicking a leg backwards from a kneeling position.",
    steps: ["Kneel on all fours, hands straight under your shoulders and knees under your hips.", "Kick one leg straight back and up, squeezing your glutes at the top.", "Bring your knee back in slowly."],
    mistakes: ["Arching your back as you kick.", "Kicking so high it rotates your hips."],
  },
  "side-leg-raise": {
    summary: "Works the outer hips and glute medius while standing.",
    steps: ["Stand tall, using your hand for balance and keeping your body straight.", "Raise one leg out to the side without tilting your torso.", "Lower the leg slowly back to the starting position."],
    mistakes: ["Leaning your torso to the opposite side.", "Lifting the leg too fast without control."],
  },
  "sumo-squat": {
    summary: "A wide-stance squat that targets the inner thighs and glutes.",
    steps: ["Stand with feet wider than shoulders, toes pointing outward.", "Lower your hips, keeping your back straight and knees in line with your toes.", "Stand up by pushing through your heels."],
    mistakes: ["Leaning too far forward.", "Knees caving inward."],
  },
  "lying-leg-raise": {
    summary: "Targets the lower abs by raising straight legs while lying on your back.",
    steps: ["Lie on your back, hands under your hips, legs straight.", "Lift your legs until they are perpendicular to the floor, keeping them straight.", "Lower your legs slowly without letting them touch the floor."],
    mistakes: ["Bending your knees too much as you lift.", "Using momentum to swing your legs up."],
  },
  "high-knees": {
    summary: "Running on the spot with high knees to warm up and raise your heart rate.",
    steps: ["Stand tall, feet hip-width apart.", "Lift your knees up to hip height, switching legs continuously.", "Keep a steady rhythm and a straight torso."],
    mistakes: ["Leaning your torso backward.", "Not lifting your knees high enough."],
  },
  "cat-cow": {
    summary: "Mobilises the spine, a gentle warm-up before training or a stretch afterwards.",
    steps: ["Kneel on your hands and knees, hands under your shoulders and knees under your hips.", "Breathe in, arch your back and lift your head to look forward (cow pose).", "Breathe out, round your back and drop your head to look at your navel (cat pose). Repeat 6–8 times."],
    mistakes: ["Pushing your shoulders up towards your ears.", "Moving too fast without control."],
  },
  "child-pose": {
    summary: "Relaxes the back and hips, helping your breathing slow down after training.",
    steps: ["Kneel and sit back onto your heels.", "Fold forward until your forehead rests on the floor or a pad, arms stretched long.", "Hold for 30–60 seconds and keep breathing steadily."],
    mistakes: ["Tensing your shoulders to hold yourself up.", "Holding your breath in the pose."],
  },
  "downward-dog": {
    summary: "Stretches the hamstrings, calves and shoulders; a basic yoga pose.",
    steps: ["Start on your hands and knees, then push your hips up into an inverted V.", "Keep your arms and legs straight without locking your knees, heels reaching towards the floor.", "Hold for 20–30 seconds and keep breathing steadily."],
    mistakes: ["Locking your knees and forcing your heels to the floor.", "Rounding your back and pulling your shoulders tight to your ears."],
  },
  cobra: {
    summary: "Opens the chest and stretches the abdomen, good for people who sit a lot.",
    steps: ["Lie face down, hands under your shoulders with elbows close to your body.", "Push gently with your hands to lift your chest, keeping your hips on the floor.", "Hold for 15–30 seconds, then lower slowly."],
    mistakes: ["Using your back muscles too much instead of pushing with your hands.", "Lifting your head too high and straining your neck."],
  },
  "warrior-two": {
    summary: "Builds leg strength and stability, and opens the hips and shoulders.",
    steps: ["Stand with feet wide, turning your front foot 90° and angling your back foot slightly.", "Bend your front knee until your thigh is nearly parallel to the floor, knee above your ankle.", "Keep your arms level with your shoulders and look over your front fingers. Hold for 20–30 seconds on each side."],
    mistakes: ["Front knee going past your toes.", "Hips facing forward rather than staying parallel to the side."],
  },
  "tree-pose": {
    summary: "Trains balance and stability in the hips and legs.",
    steps: ["Stand tall and shift your weight onto one leg.", "Place the other foot on your inner thigh or calf, avoiding the knee.", "Hold for 20–30 seconds, then switch sides."],
    mistakes: ["Placing your foot on the knee joint.", "Looking down at your feet and losing balance."],
  },
  "pigeon-pose": {
    summary: "Deeply stretches the hips and glutes, easing lower back tension from sitting.",
    steps: ["From a hands-on-floor position, bring one knee forward with your shin lying across your body.", "Stretch the back leg straight out behind you, hips level.", "Hold for 30–60 seconds, then switch sides. Skip this exercise if your knee hurts."],
    mistakes: ["Twisting the front knee hard, causing joint pain.", "Forcing your hips down by tensing them."],
  },
  "seated-forward-fold": {
    summary: "Stretches the hamstrings and lower back, easy to do anywhere.",
    steps: ["Sit with your legs straight out in front of you, back tall.", "Breathe in to lengthen your spine, then breathe out and fold from the hips towards your feet.", "Hold for 30 seconds and keep breathing steadily. Your knees can bend slightly."],
    mistakes: ["Folding from your back instead of your hips.", "Bouncing down, which over-stretches the muscles."],
  },
  "bird-dog": {
    summary: "Stabilises the spine and core, a basic exercise for mild lower back pain once a doctor has approved it.",
    steps: ["Kneel on your hands and knees, back straight.", "Extend your right arm forward and your left leg back, parallel to the floor.", "Hold for 3–5 seconds, then switch sides. Repeat 8–10 times per side."],
    mistakes: ["Hips twisting to one side.", "Arching your back as you lift your limbs."],
  },
  "chair-pose": {
    summary: "Warms up the thighs and glutes and builds leg endurance.",
    steps: ["Stand with feet together and raise your arms overhead.", "Sit down as if into a chair, weight pressed into your heels.", "Hold for 20–30 seconds. Keep your knees from going past your toes."],
    mistakes: ["Knees caving inward.", "Arching your back instead of keeping it straight."],
  },
  "triangle-pose": {
    summary: "Stretches the hips, hamstrings and the sides of the body.",
    steps: ["Stand with feet wide and turn your front foot outward.", "Lean towards the front leg, reaching your hand to your shin or the floor, with the other arm pointing up.", "Hold for 20–30 seconds, then switch sides."],
    mistakes: ["Bending forward instead of leaning sideways.", "Locking your front knee."],
  },
  "hip-flexor-stretch": {
    summary: "Stretches hip flexors that have tightened from too much sitting.",
    steps: ["Kneel on one knee with the other foot placed forward in a lunge position.", "Gently push your hips forward, keeping your back straight.", "Hold for 30 seconds on each side."],
    mistakes: ["Arching your back too much.", "Kneeling directly on a hard floor, which causes pain."],
  },
  "chair-squat": {
    summary: "Squat down until you touch a chair, helping you learn depth and keep your back straight.",
    steps: ["Stand in front of a chair, feet shoulder-width apart, toes slightly out.", "Push your hips back and sit down until you lightly touch the chair.", "Stand up through your heels, keeping your back straight."],
    mistakes: ["Leaning your back forward as you sit.", "Knees caving inward as you stand up."],
  },
  "step-up": {
    summary: "Step up onto a box and stand tall, building leg strength and balance.",
    steps: ["Place one whole foot on the box, with the whole sole firmly planted.", "Push through your heel to stand on the box, bringing the other leg up.", "Step down slowly with the trailing leg, then switch legs."],
    mistakes: ["Pushing off the bottom leg instead of the one on the box.", "A box that is too high, causing your back to lean forward."],
  },
  "bench-press": {
    summary: "A foundation exercise for building chest strength and size.",
    steps: ["Lie on the bench with your eyes under the bar, hands slightly wider than shoulders.", "Lower the bar to lightly touch your chest, elbows at about 45°.", "Press the bar up with straight arms, keeping your shoulder blades pressed into the bench."],
    mistakes: ["Bouncing the bar off your chest.", "Lifting your hips off the bench to press."],
  },
  "lat-pulldown": {
    summary: "Builds the lats, the foundation for pull-ups.",
    steps: ["Sit with your thighs locked under the pad, gripping the bar wider than your shoulders.", "Pull the bar down to your upper chest, elbows down and in.", "Slowly return the bar up, keeping the tension in your lats."],
    mistakes: ["Leaning too far back.", "Pulling with your arms instead of your back."],
  },
  "seated-cable-row": {
    summary: "Develops the mid back and an upright posture.",
    steps: ["Sit with your feet on the footplate and your back straight.", "Pull the handle towards your lower abs, elbows close to your body.", "Return the handle slowly, keeping your back from rounding forward."],
    mistakes: ["Rocking your body to pull.", "Shrugging your shoulders up towards your ears."],
  },
  "hip-thrust": {
    summary: "The best exercise for building glute strength.",
    steps: ["Rest your upper back on a bench, with the barbell across your hips and feet shoulder-width apart.", "Drive your hips up until your body forms a straight line from shoulders to knees.", "Squeeze your glutes at the top for one second, then lower slowly."],
    mistakes: ["Arching your back too much at the top.", "Pushing with your back instead of your glutes."],
  },
  "leg-press": {
    summary: "Builds leg strength with heavy loads while putting less load on the back than a barbell squat.",
    steps: ["Sit with your back fully against the pad and your feet in the middle of the platform.", "Push the platform until your knees are nearly straight, without locking them.", "Bend your knees slowly, keeping them from going past your toes."],
    mistakes: ["Locking your knees at the top.", "Your glutes lifting off the pad when you lower deeply."],
  },
  "kettlebell-swing": {
    summary: "An explosive calorie-burning exercise where the power comes from the hips, not the arms.",
    steps: ["Stand with feet wide, hinge forward and hold the kettlebell between your legs with both hands.", "Snap your hips forward so the bell floats up to shoulder height, powered by your hips.", "Let the bell fall back, hinge your hips again and repeat in a steady rhythm."],
    mistakes: ["Pulling the bell up with your arms and shoulders.", "Rounding your back as you bend down."],
  },
  "farmers-carry": {
    summary: "Builds grip strength and stabilises the core and shoulders.",
    steps: ["Hold two heavy dumbbells at your sides, torso straight.", "Walk with even steps for 20–30 metres, shoulders low and level.", "Put the weights down, rest, then repeat."],
    mistakes: ["Leaning to one side.", "Taking steps that are too short and bouncing."],
  },
  "face-pull": {
    summary: "Builds the rear delts and improves shoulder posture.",
    steps: ["Set a cable at face height and grip the rope with your thumbs pointing towards you.", "Pull the rope towards your face, elbows high and level with your shoulders.", "Return the rope slowly, keeping your shoulders from rising."],
    mistakes: ["Pulling with your back and leaning backwards.", "Using a weight too heavy that breaks your form."],
  },
  "hammer-curl": {
    summary: "Builds the upper arm and forearms by holding the weights with palms facing each other.",
    steps: ["Stand tall, holding dumbbells with palms facing your body.", "Curl the weights up to shoulder height, elbows close to your body.", "Lower slowly, keeping your arms straight at the bottom."],
    mistakes: ["Rocking your body to lift the weights.", "Moving your elbows forward."],
  },
  "tricep-dip": {
    summary: "Builds the triceps using only a chair and your bodyweight.",
    steps: ["Sit on the edge of a chair, hands gripping the edge, hips off the seat.", "Slide down until your elbows bend to about 90°.", "Push yourself back up with your arms to the starting position."],
    mistakes: ["Elbows flaring out to the sides.", "Shrugging your shoulders up towards your ears."],
  },
  "cable-crunch": {
    summary: "A weighted crunch that builds more ab strength than a regular crunch.",
    steps: ["Kneel facing the machine, holding the rope behind your head or at your temples.", "Curl your abs, bringing your chest towards your thighs, with your hips still.", "Return slowly to the starting position."],
    mistakes: ["Pulling with your arms and hips instead of your abs.", "Holding your breath while you crunch."],
  },
  "ab-wheel": {
    summary: "An advanced ab exercise that needs strong back and shoulders before you start.",
    steps: ["Kneel with both hands on the wheel, placed in front of your knees.", "Roll forward slowly, keeping your back straight, only as far as you can hold good form.", "Pull the wheel back using your abs."],
    mistakes: ["Arching your back as you roll out.", "Rolling out too far, beyond your ability."],
  },
  "cable-crossover": {
    summary: "Isolates and sculpts the chest with low joint load.",
    steps: ["Set the pulleys high, hold a handle in each hand and step one leg forward.", "Bring your hands forward and together in front of you, elbows slightly bent and held in place.", "Return your hands slowly, keeping a stretch in your chest at the wide position."],
    mistakes: ["Using your arms and shoulders to pull instead of your chest.", "Bending your elbows so the movement becomes a push."],
  },
  "pull-up": {
    summary: "A foundational bodyweight pull for the lats, shoulder width and pulling strength.",
    steps: ["Hang from the bar with hands slightly wider than your shoulders, palms facing away.", "Pull yourself up until your chin clears the bar, elbows down and in.", "Lower yourself slowly, fully straightening your arms at the bottom."],
    mistakes: ["Kicking your legs and swinging to gain momentum.", "Dropping down fast and losing control at the bottom."],
  },
  "barbell-row": {
    summary: "Builds mid-back thickness with a barbell.",
    steps: ["Hinge your hips, keep your back straight, letting the bar hang directly below your shoulders.", "Pull the bar to your lower abs, elbows close to your body.", "Lower the bar slowly without letting your back round."],
    mistakes: ["Rounding your back as you pull.", "Using body momentum to lift the bar."],
  },
  deadlift: {
    summary: "The strongest compound lift, working the posterior chain from the lower back down to the heels.",
    steps: ["Stand close to the bar, feet hip-width apart, gripping the bar just outside your legs.", "Keep your back straight and push through your legs and hips to stand up.", "Lower the bar slowly by pushing your hips back."],
    mistakes: ["Rounding your back as you lift.", "Pulling with your arms instead of your hips and legs."],
  },
  "triceps-pushdown": {
    summary: "Isolates the triceps with a cable.",
    steps: ["Stand facing the machine with elbows close to your body, gripping the bar or rope.", "Push down until your arms are straight, keeping your elbows still.", "Return slowly until your elbows bend to about 90°."],
    mistakes: ["Elbows drifting forward or outward.", "Rocking your body to push the weight down."],
  },
  "overhead-triceps-extension": {
    summary: "Stretches the triceps well in a lengthened position.",
    steps: ["Stand or sit, holding one dumbbell with both hands behind your head.", "Straighten your arms overhead, elbows pointing up and kept close to your head.", "Lower the weight slowly behind your head."],
    mistakes: ["Elbows flaring out to the sides.", "Arching your back too much when standing."],
  },
  dips: {
    summary: "A demanding exercise for the triceps and lower chest.",
    steps: ["Support yourself on the parallel bars, torso upright, legs bent or straight.", "Lower yourself until your elbows bend to about 90°.", "Push back up until your arms are straight."],
    mistakes: ["Shrugging your shoulders up towards your ears.", "Going too deep, which can strain your shoulders."],
  },
  "single-leg-squat": {
    summary: "A one-leg squat, much harder than a two-leg squat and requiring good balance.",
    steps: ["Stand on one leg, the other leg extended forward, arms out for balance.", "Lower your hips slowly, keeping your knee in line with your toes.", "Push through your heel to stand."],
    mistakes: ["Knee caving inward.", "Leaning forward too much to keep balance."],
  },
  "reverse-lunge": {
    summary: "Step backwards into a lunge, which puts less stress on the knees than a forward lunge.",
    steps: ["Stand tall and step one leg back.", "Lower your hips straight down until both knees are bent about 90°.", "Push off the front leg to return to standing, then switch legs."],
    mistakes: ["Leaning your torso forward.", "Front knee going well past your toes."],
  },
  "single-leg-bridge": {
    summary: "A single-leg glute bridge that adds load to the glutes and keeps the body stable.",
    steps: ["Lie on your back with one knee bent and that foot flat on the floor, the other leg straight.", "Lift your hips with glute power, keeping your body straight from shoulders to knee.", "Lower your hips slowly and repeat."],
    mistakes: ["Hips tilting to one side.", "Using your lower back to lift instead of your glutes."],
  },
  "bulgarian-split-squat": {
    summary: "Rest the top of your back foot on a chair and lower with the front leg; a hard exercise for the thighs and glutes.",
    steps: ["Stand one step away from a chair and rest the top of your back foot on it.", "Lower your hips straight down with the front leg until the front thigh is close to parallel with the floor.", "Push through the front heel to stand."],
    mistakes: ["Placing the front foot too close to the chair.", "Front knee caving inward."],
  },
  "dead-bug": {
    summary: "Keeps your back close to the floor while opposite arm and leg extend, a great way to learn control.",
    steps: ["Lie on your back with arms pointing to the ceiling and thighs bent to 90°, shins parallel to the floor.", "Extend your right arm and left leg back without letting your lower back lift off the floor.", "Return to the starting position, then switch sides."],
    mistakes: ["Lower back lifting off the floor as you extend.", "Extending your limbs too low and losing control."],
  },
  "inverted-row": {
    summary: "Pull yourself up while lying under a bar or sturdy table, a substitute for pull-ups when you are not strong enough yet.",
    steps: ["Lie under the bar, grip it firmly, with your body straight from shoulders to heels.", "Pull your chest up towards the bar using your back, elbows towards your hips.", "Lower yourself slowly with arms fully extended."],
    mistakes: ["Hips sagging as you pull.", "Pulling with your shoulders instead of your back."],
  },
  "russian-twist": {
    summary: "Seated rotation that builds strength in the obliques.",
    steps: ["Sit on the floor, lean back slightly with knees bent.", "Rotate your torso and touch the floor on one side, then the other.", "Keep your back straight and your rhythm steady."],
    mistakes: ["Rounding your back as you twist.", "Turning with your hands instead of your torso."],
  },
  "side-plank": {
    summary: "Balance on one forearm and the side of your foot with your body straight, building oblique strength.",
    steps: ["Lie on your side, elbow directly under your shoulder, legs stacked.", "Lift your hips until your body forms a straight line from shoulders to heels.", "Hold steadily, then switch sides."],
    mistakes: ["Hips sagging towards the floor.", "Shoulder shrugging up towards your ear."],
  },
  "jump-rope": {
    summary: "A light cardio exercise that burns calories quickly and improves coordination.",
    steps: ["Keep your elbows close to your body and turn the rope with your wrists, not your whole arms.", "Jump lightly on the balls of your feet, just high enough for the rope to pass under.", "Keep a steady rhythm and breathe evenly."],
    mistakes: ["Jumping too high, which tires you out and strains your knees.", "Swinging your whole arms instead of your wrists."],
  },
  "brisk-walk": {
    summary: "A fast walk that is gentle on the joints, good for warming up or recovering.",
    steps: ["Stand tall, taking moderate, comfortably long strides and landing heel first.", "Swing your arms naturally in time with your legs.", "Walk fast enough to raise your breathing, but still be able to talk in full sentences."],
    mistakes: ["Leaning your torso forward.", "Taking strides so long they strain your hips."],
  },
  "stationary-cycling": {
    summary: "Stationary or road-bike cycling, with low impact on the knees and hips.",
    steps: ["Adjust the seat so your leg is slightly bent at the bottom of each pedal stroke.", "Keep your back straight and rest your hands lightly on the handlebars.", "Pedal at an even pace with both legs working equally."],
    mistakes: ["Seat too low, which strains the knees.", "Hunching your back too much."],
  },
  "dumbbell-fly": {
    summary: "Lie on your back and open your arms wide with dumbbells, stretching and contracting the chest.",
    steps: ["Lie on your back with the dumbbells above your chest, elbows slightly bent.", "Open your arms out to the sides until you feel a stretch in your chest.", "Bring your arms back together as if hugging a large tree."],
    mistakes: ["Bending your elbows too much, turning it into a press.", "Lowering the weights too far and straining the shoulders."],
  },
  "incline-dumbbell-press": {
    summary: "Press dumbbells on a bench inclined around 30–45° to target the upper chest.",
    steps: ["Sit on the incline bench with dumbbells at shoulder height, palms facing forward.", "Press the dumbbells up, almost straight but with elbows not locked.", "Lower the weights slowly to chest level, then press again."],
    mistakes: ["Arching your back too much as you press.", "Lowering the weights too far and straining the front shoulders."],
  },
  "decline-push-up": {
    summary: "Raise your feet on a low bench to increase the load on the shoulders and upper chest; harder than a regular push-up.",
    steps: ["Rest the top of your feet on a bench, hands on the floor under your shoulders.", "Keep your body straight from head to heels and lower your chest close to the floor.", "Push back up to the starting position."],
    mistakes: ["Hips sagging or lifting too high.", "Lifting your head as you lower."],
  },
  "single-leg-rdl": {
    summary: "Hinge forward on one leg while holding a dumbbell, training the hamstrings and balance.",
    steps: ["Stand on one leg with the dumbbell in the hand on the same side, back straight.", "Hinge at the hips and extend the other leg behind you, letting the dumbbell travel close to your leg.", "Return to standing by squeezing your glutes and keeping your hips level."],
    mistakes: ["Rounding your back instead of hinging at the hips.", "Hips rotating to the side as you extend the leg."],
  },
  "lateral-lunge": {
    summary: "Take a long step to the side and lower your hips towards the bent leg, training the inner thighs and hips.",
    steps: ["Stand with feet wide, step one leg out to the side and bend that knee.", "Lower your hips towards the bent leg while the other leg stays straight.", "Push off the heel to return to the centre."],
    mistakes: ["Bent knee going past your toes.", "Leaning your torso forward as you lower."],
  },
  "front-raise": {
    summary: "Raise dumbbells forward to shoulder height to target the front delts.",
    steps: ["Stand tall with dumbbells at your thighs, palms facing your body.", "Raise your arms straight forward to shoulder height.", "Lower slowly to the starting position."],
    mistakes: ["Swinging by leaning backward.", "Raising the weights so high that your neck strains."],
  },
  "rear-delt-fly": {
    summary: "Bend forward and open your arms with dumbbells to work the rear delts and upper back.",
    steps: ["Hinge forward to about 45°, back straight, dumbbells hanging below your shoulders.", "Open your arms out to the sides, elbows slightly bent, until level with your shoulders.", "Lower slowly to the starting position."],
    mistakes: ["Using body momentum to lift the weights.", "Shrugging your shoulders as you raise your arms."],
  },
  "cossack-squat": {
    summary: "A deep squat to one side while the other leg stays straight, improving hip flexibility and inner-thigh strength.",
    steps: ["Stand with feet wide, toes angled slightly outward.", "Lower your hips to one side, bending the knee on that side while the other leg stays straight.", "Push off the bent leg back to the centre, then switch sides."],
    mistakes: ["Lifting your heels off the floor.", "Bent knee going well past your toes."],
  },
  "dumbbell-side-bend": {
    summary: "Hold one dumbbell and bend to the side to train the obliques and side body.",
    steps: ["Stand tall, holding a dumbbell in one hand, the other hand behind your head.", "Bend towards the side with the weight, sliding it down your leg.", "Return to standing and switch sides."],
    mistakes: ["Leaning forward or backward.", "Using momentum instead of your obliques."],
  },
  "dumbbell-shrug": {
    summary: "Lift your shoulders straight up and down with dumbbells to train the upper traps.",
    steps: ["Stand tall with dumbbells hanging at your sides, arms relaxed.", "Lift your shoulders straight up towards your ears.", "Hold for one beat at the top, then lower slowly."],
    mistakes: ["Rolling your shoulders in circles.", "Bending your elbows to pull the weights up instead of shrugging."],
  },
  "upright-row": {
    summary: "Pull dumbbells up close to your body to chest height to target the side delts and traps.",
    steps: ["Stand tall with dumbbells in front of your thighs, palms facing your body.", "Lead with your elbows and pull the weights up close to your body to chest height.", "Keep your elbows no higher than your shoulders, and lower the weights slowly to your thighs."],
    mistakes: ["Pulling too high, which pinches and strains the shoulders.", "Taking the weights too far from your body."],
  },
  "triceps-kickback": {
    summary: "Bend forward, keep the upper arm still and extend only the forearm to train the triceps.",
    steps: ["Place one hand and the knee on the same side on a bench, the other hand holding a weight, back nearly parallel to the floor.", "Keep your elbow close to your body and your upper arm parallel to the floor.", "Extend your forearm back until straight, hold for one beat, then lower slowly."],
    mistakes: ["Upper arm swinging with the weight.", "Choosing a weight so heavy you need momentum."],
  },
  "dumbbell-pullover": {
    summary: "Lie on a bench and move a weight over your head then back to your chest to train the chest and lats.",
    steps: ["Lie across the bench holding one end of a dumbbell with both hands, the weight resting on your chest.", "Keep your elbows slightly bent and fixed, lowering the weight over your head until your chest stretches.", "Use your chest and back to pull the weight back over your chest."],
    mistakes: ["Lowering the weight so far that your shoulders hurt.", "Bending your elbows too much, turning it into a triceps exercise."],
  },
  "incline-dumbbell-fly": {
    summary: "Open your arms on a bench inclined around 30° to target the upper chest.",
    steps: ["Sit on the incline bench set to about 30°, lie back with the dumbbells held above your chest, palms facing each other.", "Keep your elbows slightly bent and open your arms out to the sides, level with your shoulders.", "Use your chest to bring your arms back together as if hugging."],
    mistakes: ["Bench set too steep, turning it into a shoulder exercise.", "Lowering the weights too far and straining the front shoulders."],
  },
  "cuban-press": {
    summary: "Lift the weights in stages: pull up, rotate the forearms and press overhead; trains the shoulders and rotator muscles.",
    steps: ["Stand tall, holding two very light weights in front of your body.", "Raise your elbows out to the sides until level with your shoulders, elbows bent 90°.", "Keep your upper arms still, rotate your forearms up and press the weights overhead, then lower back along the same path."],
    mistakes: ["Weights too heavy to rotate your forearms.", "Moving too quickly so the steps blur together."],
  },
  "zottman-curl": {
    summary: "Curl with palms facing up and rotate your wrists down as you lower, training the biceps and forearms.",
    steps: ["Stand tall, holding two weights with palms facing forward.", "Curl the weights up to shoulder height, rotating your wrists so palms face down at the top.", "Lower slowly with palms facing down, then rotate back at the bottom."],
    mistakes: ["Lowering the weights too fast.", "Swinging your body to lift the weights."],
  },
  "side-lying-rear-delt-raise": {
    summary: "Lie on your side and raise one arm holding a light weight to train the rear delts; only very light weight is needed.",
    steps: ["Lie on your side, lower arm under your head, upper arm holding a light weight.", "Keep your arm straight and lift the weight until it points to the ceiling.", "Lower slowly, finish one side, then switch sides."],
    mistakes: ["Rolling your body backwards.", "Bending your elbow to lift the weight instead of using your shoulder."],
  },
  "chest-supported-row": {
    summary: "Lie face down on an inclined bench and pull dumbbells to your sides; your lower back is supported, which is safer than bent-over rows.",
    steps: ["Lie face down on the incline bench, chest against the pad, dumbbells hanging straight down.", "Pull the weights towards your hips with your elbows, keeping your chest on the pad.", "Hold for one beat at the top, then lower slowly."],
    mistakes: ["Chest coming off the pad to lift the weights.", "Pulling with your shoulders instead of your elbows and back."],
  },
  "neutral-grip-dumbbell-press": {
    summary: "Lie on a bench with palms facing each other and elbows close to your body; easier on the shoulders than a regular dumbbell press.",
    steps: ["Lie on the bench with two dumbbells held with palms facing each other.", "Lower the weights slowly to either side of your chest, elbows close to your body.", "Press up until your arms are almost straight, then repeat."],
    mistakes: ["Elbows flaring out to the sides.", "Lowering the weights too fast."],
  },
  "arnold-press": {
    summary: "Press dumbbells while rotating your wrists from palms facing you to palms facing forward, training the front and side delts evenly.",
    steps: ["Sit on a bench with back support, dumbbells in front of your chin, palms facing you.", "Press up while rotating your wrists so your palms face forward at the top.", "Lower along the same path, rotating back at the bottom."],
    mistakes: ["Rotating first and pressing second, making two separate movements.", "Using a weight so heavy you need to swing with your back."],
  },
  "close-grip-push-up": {
    summary: "Place your hands closer together to increase the load on the triceps, a push-up focused on the back of the arms.",
    steps: ["Place your hands on the floor, closer together than your shoulders.", "Keep your body straight from head to heels, elbows close to your body as you lower.", "Push back up to the starting position."],
    mistakes: ["Elbows flaring outward.", "Hips sagging or lifting."],
  },
  "sissy-squat": {
    summary: "Lean back and push the knees forward to train the front thighs deeply; hold something sturdy for balance.",
    steps: ["Hold a sturdy object with one hand, feet hip-width apart.", "Raise your heels, push your knees forward and lean your torso back so your knees, hips and shoulders stay in a line.", "Lower only as deep as your quads can control, then pull back up with your quads."],
    mistakes: ["Hips pushing back, turning it into a regular squat.", "Going too deep right from the start."],
  },
  "spider-curl": {
    summary: "Lie face down on an inclined bench with arms hanging to target the biceps in the shortened range, without using momentum.",
    steps: ["Lie face down on the incline bench, chest against the pad, arms hanging straight down holding a weight.", "Keep your upper arms vertical and curl the weight up to shoulder height.", "Hold at the top, then lower until your arms are almost straight."],
    mistakes: ["Upper arms drifting forward.", "Lifting your chest off the pad to gain momentum."],
  },
  "scaption-raise": {
    summary: "Raise light weights along a diagonal between front and side, which is gentler on the shoulders than a straight lateral raise.",
    steps: ["Stand tall, holding light weights at your sides with thumbs pointing up.", "Raise your arms along a diagonal forward, to shoulder height.", "Lower slowly to the starting position."],
    mistakes: ["Raising straight forward or fully to the side.", "Swinging your body to get momentum."],
  },
  "prone-y-raise": {
    summary: "Lie face down and lift your arms into a Y shape to train the rear delts and mid back; you can do it without weights.",
    steps: ["Lie face down on a mat, arms stretched in front of you in a Y shape, thumbs pointing up.", "Lower your shoulders away from your ears, then lift your arms off the floor.", "Hold for one beat, then lower slowly."],
    mistakes: ["Shrugging your shoulders up towards your ears.", "Lifting too high, so your lower back has to work."],
  },
  "archer-push-up": {
    summary: "A push-up shifted to one side, with one arm taking most of the load; a step towards a one-arm push-up.",
    steps: ["Place your hands wider than your shoulders, body straight from head to heels.", "Lower your body to one side, bending the elbow on that side while the other arm stays nearly straight.", "Push back through the bent arm to the centre, then switch sides."],
    mistakes: ["Body tilting or rotating.", "Not lowering deep enough, so it becomes a regular push-up."],
  },
  "curtsy-lunge": {
    summary: "Step one leg behind and across, then lower the knee; works the glutes and thighs and is gentler on the knees than a forward lunge.",
    steps: ["Stand with feet hip-width apart, optionally holding a dumbbell at your chest.", "Step one leg behind and out to the side, landing behind your front foot.", "Lower your knee, driving through the front leg to return to standing, then switch sides."],
    mistakes: ["Front knee caving inward.", "Stepping too far back so your body twists."],
  },
  "plank-shoulder-tap": {
    summary: "In a push-up position, tap the opposite shoulder in turn; trains the abs while keeping the hips stable.",
    steps: ["Get into a push-up position with feet wider than your shoulders.", "Lift one hand to tap the opposite shoulder, then put it back down.", "Switch hands, keeping your hips from rocking to either side."],
    mistakes: ["Hips rotating as you tap.", "Lower back sagging when you tap."],
  },
  "dumbbell-snatch": {
    summary: "Pull a dumbbell from the floor to overhead with one arm, using leg and hip power; a full-body movement that requires good technique.",
    steps: ["Place the dumbbell between your feet, hinge your hips and knees and grip the weight with one hand.", "Drive your legs and hips hard to pull the weight close to your body.", "Rotate your wrist to bring the weight overhead, then lower it in sections."],
    mistakes: ["Pulling the weight with your arm only.", "Rounding your back as you pull."],
  },
  "concentration-curl": {
    summary: "Sit on a bench with your elbow resting on your thigh to isolate the biceps and avoid momentum.",
    steps: ["Sit on the edge of a bench, legs apart, holding a weight with your elbow resting on the inside of your thigh.", "Keep your upper arm still and curl the weight up to shoulder height.", "Hold at the top, lower slowly, then switch arms."],
    mistakes: ["Leaning back to gain momentum.", "Elbow leaving your thigh."],
  },
  "reverse-hyper": {
    summary: "Lie face down on the edge of a bench and lift your legs with your glutes, training the glutes and hamstrings with your lower back supported.",
    steps: ["Lie face down with your hips at the edge of a bench, legs hanging off and hands holding the sides of the bench.", "Squeeze your glutes and lift your straight legs to hip level.", "Hold for one beat, then lower slowly."],
    mistakes: ["Kicking your legs for momentum.", "Lifting too high, which compresses the lower back."],
  },
  "scapula-push-up": {
    summary: "Keep your arms straight and move only your shoulder blades to train the muscles around the shoulders and the serratus anterior.",
    steps: ["Start in a push-up position with arms straight.", "Keep your arms straight and lower your chest slightly so your shoulder blades come together.", "Push the floor away to raise your back, spreading your shoulder blades apart, then repeat."],
    mistakes: ["Bending your elbows, turning it into a regular push-up.", "Hips sagging or lifting."],
  },
  "incline-push-up": {
    summary: "Place your hands on a sturdy chair or table to reduce the load; a beginner push-up exercise.",
    steps: ["Place your hands on a chair seat or sturdy table, slightly wider than your shoulders.", "Keep your body straight from head to heels, stepping your feet back.", "Bend your elbows to bring your chest close to the edge of the chair, then push back."],
    mistakes: ["Hips sagging.", "Only nodding your head without bending your elbows."],
  },
  "quad-stretch": {
    summary: "Stand on one leg and pull the heel towards your glutes to stretch the front thigh; use after training.",
    steps: ["Stand on one leg, holding a wall for balance if needed.", "Hold the top of the other foot with your hand and pull your heel towards your glutes.", "Keep your knees together and hold for 20–30 seconds, then switch sides."],
    mistakes: ["Knee flaring out to the side.", "Arching your back too much to pull your leg."],
  },
  "knee-to-chest": {
    summary: "Lie on your back and pull your knees towards your chest to relax the lower back and glutes.",
    steps: ["Lie on your back with your legs relaxed on the floor.", "Hug one or both knees to your chest with your arms.", "Hold for 20–30 seconds, then lower your legs slowly."],
    mistakes: ["Pulling jerkily instead of slowly.", "Pulling hard when your back is already in a lot of pain."],
  },
  "body-up": {
    summary: "From a forearm plank, push your palms down to lift your elbows off the floor, training the triceps and torso.",
    steps: ["Rest on your forearms with your hands in front of your head, body straight from head to heels.", "Push your palms into the floor until your elbows lift and your arms are nearly straight.", "Lower slowly back to the forearm position."],
    mistakes: ["Hips sagging or lifting to gain momentum.", "Lowering too quickly."],
  },
  "kneeling-push-up": {
    summary: "Kneeling reduces the load, making it a gentle push-up for beginners.",
    steps: ["Kneel on a mat with hands slightly wider than your shoulders.", "Keep your body straight from head to knees, then bend your elbows to lower your chest.", "Push back up to the starting position."],
    mistakes: ["Hips rising so only the upper body moves.", "Not lowering far enough."],
  },
  "wrist-curl": {
    summary: "Sit with your forearm resting on your thigh and curl only your wrist to train the front forearms.",
    steps: ["Sit on a chair with your forearm resting on your thigh, wrist hanging over the edge.", "Hold the weight palm up and curl your wrist to lift the weight.", "Hold for one beat at the top, then lower slowly."],
    mistakes: ["Lifting your forearm to gain momentum.", "Weight so heavy that you can only shake it."],
  },
  "split-squat": {
    summary: "Stand in a split stance and lower straight down; a basic exercise for learning the single-leg squat.",
    steps: ["Stand with one foot forward and one back, about a long step apart, back heel raised.", "Lower straight down, both knees bending, until the back knee nearly touches the floor.", "Push through the front leg to stand, complete one side, then switch."],
    mistakes: ["Front knee caving inward.", "Putting all your weight forward."],
  },
  "calf-stretch": {
    summary: "Stand facing a wall and stretch one leg back to lengthen the calf; use after training or when your calves feel tight.",
    steps: ["Stand facing a wall with both hands on it.", "Step one leg back with the heel flat on the floor and the front knee slightly bent.", "Hold for 20–30 seconds, then switch legs."],
    mistakes: ["Back heel lifting off the floor.", "Pushing so hard that it causes sharp pain."],
  },
  "towel-curl": {
    summary: "Sit and press your foot on a towel to create resistance, then curl your arm; trains the biceps without weights.",
    steps: ["Sit on a chair with a towel under one foot, holding both ends of the towel in one hand.", "Press your foot down to create resistance, and curl your arm up until the elbow is fully bent.", "Lower slowly and keep the resistance from your foot throughout."],
    mistakes: ["Leaning back for momentum.", "Your foot not creating any resistance."],
  },
  "towel-door-row": {
    summary: "Wrap a towel around a firmly closed door handle and pull yourself towards the door; a row with no equipment.",
    steps: ["Wrap a long towel around two door handles, holding one end in each hand, and position your feet close to the door.", "Keep your body straight, lean back until your arms are nearly straight.", "Squeeze your shoulder blades and pull your chest towards the door, then lower slowly."],
    mistakes: ["Hips sagging to gain momentum.", "Pulling with your arms without squeezing your shoulder blades."],
  },
  "incline-dumbbell-curl": {
    summary: "Sit on an inclined bench with your arms hanging behind you to stretch the biceps more than a standing curl.",
    steps: ["Sit on the incline bench, back against the pad, holding dumbbells hanging at your sides.", "Keep your upper arms vertical to the floor and curl the weights up to shoulder height.", "Lower slowly until your arms are nearly straight, feeling a stretch in the biceps."],
    mistakes: ["Elbows drifting forward to gain momentum.", "Weight so heavy that you can't reach the full range of motion."],
  },
  "overhead-carry": {
    summary: "Hold a dumbbell overhead and walk slowly, training shoulder stability and keeping your torso straight.",
    steps: ["Press one dumbbell overhead with one arm, elbow locked.", "Keep your other arm relaxed at your side, squeeze your abs and stand tall.", "Walk slowly and evenly until the time or distance is up, then switch arms."],
    mistakes: ["Elbow bending or the arm drifting forward.", "Leaning to one side to balance the weight."],
  },
  "prone-pulldown": {
    summary: "Lie face down, lift your arms forward and pull your elbows towards your hips like a pull-down; trains the back with no equipment.",
    steps: ["Lie face down with arms stretched forward, forehead resting on the floor.", "Lift your chest and arms slightly off the floor.", "Pull your elbows towards your hips, then extend your arms back, keeping your neck straight."],
    mistakes: ["Tilting your head back and lifting it too high.", "Using your lower back to lift too forcefully."],
  },
};

/** Nội dung bài tập theo ngôn ngữ. Thiếu bản dịch thì giữ chữ Việt gốc. */
export function localizedExercise(
  e: { id: string; summary: string; steps: readonly string[]; mistakes: readonly string[]; cameraTip?: string; primary: readonly string[]; secondary: readonly string[] },
  locale: "vi" | "en",
) {
  const en = locale === "en" ? EXERCISE_EN[e.id] : undefined;
  const muscle = (m: string) => (locale === "en" ? (MUSCLE_EN[m] ?? m) : m);
  return {
    summary: en?.summary ?? e.summary,
    steps: en?.steps ?? e.steps,
    mistakes: en?.mistakes ?? e.mistakes,
    cameraTip: e.cameraTip && locale === "en" ? (CAMERA_TIP_EN[e.cameraTip] ?? e.cameraTip) : e.cameraTip,
    primary: e.primary.map(muscle),
    secondary: e.secondary.map(muscle),
  };
}
