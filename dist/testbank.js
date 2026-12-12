// The first answer in the source is the key. Order is randomized at presentation.
const tests=[
`Heart|Which organ pumps blood through your body?|Heart|Stomach|Liver|Each heartbeat pushes blood along blood vessels.
Lungs|Which organs take oxygen from the air?|Lungs|Kidneys|Eyes|Air reaches tiny sacs in the lungs. Oxygen passes into the blood there.
Skull|Which part is a hard shell around your brain?|Skull|Ribs|Pelvis|The skull protects your brain and forms the shape of your face.
Bladder|Where is pee stored until you go to the toilet?|Bladder|Liver|Stomach|The bladder stretches as it fills with pee.
Ribs|What do these curved bones protect?|Heart and lungs|Brain and eyes|Knees and feet|Your ribs form a cage around your chest.
Femur|Where would you find this long bone?|Thigh|Arm|Neck|The femur runs from the hip to the knee.
Brain|Which organ helps you remember your name?|Brain|Liver|Pancreas|Different areas of your brain work together to make and use memories.
Stomach|Which part mixes food with digestive juices after you swallow?|Stomach|Heart|Bladder|The stomach uses muscles to churn food.
Diaphragm|Which way does this muscle move when you breathe in?|Down|Up|It stays still|Moving down makes more room in the chest for the lungs to expand.`,
`Heart|Which chamber pumps blood into the aorta?|Left ventricle|Right atrium|Right ventricle|The left ventricle generates the pressure that drives systemic blood flow.
Lungs|Which lung normally has three lobes?|Right lung|Left lung|Both lungs|The right lung has horizontal and oblique fissures. The left usually has only an oblique fissure.
Liver|Which organ makes bile?|Liver|Pancreas|Gallbladder|Hepatocytes produce bile. The gallbladder stores and concentrates it.
Kidneys|Why is the right kidney usually lower?|The liver sits above it|The spleen pushes it down|Its ureter is always longer|The large right lobe of the liver occupies space above the right kidney.
Brain|Which region helps coordinate balance and movement?|Cerebellum|Occipital lobe|Pituitary gland|The cerebellum integrates information to adjust movement and balance.
Spine|How many vertebrae form the cervical region?|7|12|5|Seven cervical vertebrae support the head. The thoracic region has twelve and the lumbar region five.
Airways|What is the ridge where the trachea divides called?|Carina|Hilum|Pleura|The carina lies at the division into the two main bronchi.
Pancreas|Which hormone from this organ helps lower blood glucose?|Insulin|Glucagon|Cortisol|Pancreatic beta cells release insulin.
Biceps|Which movement does biceps brachii assist?|Forearm supination|Elbow extension|Knee flexion|Biceps attaches to the radius and helps rotate the palm upward.`,
`Heart|Which chamber lies directly anterior to the esophagus?|Left atrium|Right ventricle|Left ventricle|The left atrium forms much of the base of the heart and has a close posterior relation to the esophagus.
Kidneys|Which structure usually lies most anteriorly at the renal hilum?|Renal vein|Renal artery|Renal pelvis|The usual anterior-to-posterior order is vein, artery and pelvis.
Diaphragm|Which spinal levels supply the main motor input to the diaphragm?|C3–C5|T1–T3|T8–T10|The phrenic nerves arise primarily from cervical roots C3 through C5.
Humerus|Which nerve passes close to the surgical neck of this bone?|Axillary nerve|Ulnar nerve|Median nerve|The axillary nerve winds around the proximal humerus near the surgical neck.
Pancreas|Which vessel typically forms behind the pancreatic neck?|Portal vein|Inferior vena cava|Superior mesenteric artery|The splenic and superior mesenteric veins unite behind the neck.
Spinal cord|Where does the conus medullaris usually end in adults?|L1–L2|T5–T6|S2–S3|The roots of the cauda equina continue below the end of the spinal cord.
Appendix|What marks the base of the appendix?|Convergence of taeniae coli|Splenic flexure|Pyloric sphincter|The three taeniae coli meet at the appendiceal base. The position of the tip varies.
Thyroid|Which nerve runs close to the posterior thyroid lobe?|Recurrent laryngeal|Accessory|Phrenic|The recurrent laryngeal nerve often ascends near the tracheoesophageal groove.
Lower leg|Which nerve winds around the fibular neck?|Common fibular nerve|Tibial nerve|Femoral nerve|The common fibular nerve passes superficially around the fibular neck before dividing.`
]
export function shuffled(a){
 let v=[...a]
 for(let k=v.length-1;k>0;k--){let j=Math.floor(Math.random()*(k+1));[v[k],v[j]]=[v[j],v[k]]}
 return v
}
export const questions=tests.map(x=>x.split('\n').map(line=>line.split('|')))
