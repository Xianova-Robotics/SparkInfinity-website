// Only offer robot/hand pairs with a corresponding kinematic replay.
// Camera framing is [horizontal offset, depth, height, distance] in metres.
export const rooms=['kitchen','living','tool','factory'];
export const tasks=[
  {
    object:'bottle', title:'Unscrew the cap', parts:2, textures:['tex11.webp','tex12.webp'],
    hz:30, start:15.6, variants:[
      {model:'l7', label:'RobotEra L7 · XHand1', track:'l7-0', frames:919, release:20.50, view:[-.025,-.145,.283,1.70]},
      {model:'t21', label:'PaXini T21 · DexH13', track:'t21-0', frames:919, release:20.46, view:[-.137,-.145,.285,1.77]},
      // The corrected O1 grasp covers frames 312–768 on the original clock.
      {model:'abo1', label:'O1 · Sharpa Wave', track:'abo1-grasp', frames:457, offset:10.4, release:20.15, view:[0,-.145,.283,1.81]},
      {model:'bot2', label:'AlphaBot2 · WUJI 2.3', track:'bot2-0', frames:919, release:20.46, view:[.108,-.145,.300,1.87]}
    ]
  },
  {
    object:'blocks', title:'Stack blocks', parts:3, textures:[],
    hz:25, start:3.8, variants:[
      {model:'o1-xhand', label:'O1 · XHand1', track:'o1-xhand-blocks', frames:520, view:[-.045,-.16,.302,1.71]},
      {model:'ur7e', label:'Dual UR7e · DexH13', track:'ur7e-blocks', frames:520, view:[.025,0,.35,2.07]}
    ]
  },
  {
    object:'fridge', title:'Open the fridge', parts:4, textures:['tex10.webp'],
    hz:25, start:2.5, variants:[
      {model:'marvin', label:'Tianji Marvin · XHand1', track:'marvin-fridge', frames:767, view:[.028,.045,.205,1.77]},
      {model:'marvin-wuji', label:'Tianji Marvin · WUJI 2.3', track:'marvin-wuji-fridge', frames:747, view:[.028,.045,.205,1.77]}
    ]
  },
  {
    object:'tube', title:'Insert a test tube', parts:2, textures:['tex7.webp'],
    hz:25, start:5.5, variants:[
      {model:'l7-dex', label:'RobotEra L7 · DexH13', track:'l7-dex-tube', frames:405, view:[.02,-.12,.30,1.75]},
      {model:'t21', label:'PaXini T21 · DexH13', track:'t21-tube', frames:405, view:[-.17,-.24,.283,1.74]},
      {model:'o1-dex', label:'O1 · DexH13', track:'o1-dex-tube', frames:405, view:[-.16,-.13,.297,1.73]},
      {model:'bot2-dex', label:'AlphaBot2 · DexH13', track:'bot2-dex-tube', frames:405, view:[-.16,-.13,.25,1.65]},
      {model:'ur7e', label:'Dual UR7e · DexH13', track:'ur7e-tube', frames:405, view:[0,0,.35,2.07]}
    ]
  }
];
