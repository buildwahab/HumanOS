export const systems={
 'Overview':'Heart|Lungs|Brain|Airways|Liver|Gallbladder|Stomach|Esophagus|Spleen|Pancreas|Kidneys|Bladder|Small intestine|Colon|Appendix|Thyroid|Adrenal glands|Ureters|Eyes|Diaphragm',
 'Circulatory':'Heart|Arteries|Veins',
 'Skeletal':'Skull|Spine|Ribs|Shoulder girdle|Pelvis|Humerus|Forearm|Hands|Femur|Lower leg|Feet',
 'Muscular':'Pectorals|Abdominals|Obliques|Facial muscles|Neck muscles|Back muscles|Deltoids|Biceps|Triceps|Forearm muscles|Gluteal muscles|Quadriceps|Hamstrings|Calf muscles|Shin muscles',
 'Nervous':'Nerves|Spinal cord|Brain|Eyes',
 'Body surface':'Body',
 'Respiratory':'Lungs|Airways|Diaphragm',
 'Digestive':'Stomach|Liver|Colon|Gallbladder|Pancreas|Esophagus|Small intestine|Appendix',
 'Urinary':'Kidneys|Ureters|Bladder',
 'Endocrine':'Thyroid|Adrenal glands|Pancreas'
}
for(let i in systems)systems[i]=systems[i].split('|')
export const layers=Object.keys(systems)
export const initial=[1,1,.22,.137,.10,1,1,1,1,1]
export function weights(a){
 let out={}
 layers.forEach((l,i)=>{
  if(i===0)return
  for(let id of systems[l])out[id]=Math.max(a[i]||0,out[id]||0)
 })
 if(a[0]){
  out.Spleen=a[0];out.Eyes=a[4]>.25?a[4]:0;out.Brain=Math.min(1,(a[4]||0)*10)
  out.Skull=Math.min(1,a[2]*1.65)
  if(a[3]<.22){out.Pectorals=a[3]*.46;out.Abdominals=a[3]*.5;out.Deltoids=a[3]*2.25;out.Biceps=a[3]*1.9;out.Triceps=a[3]*1.6}
  out.Diaphragm*=.44
 }
 return out
}
export const content={
Thyroid:['Endocrine','This gland lies against the front and sides of the trachea. Its hormones help regulate energy use and growth.','A narrow isthmus connects the two lobes. Follicular cells use iodine to make thyroid hormones.'],
'Adrenal glands':['Endocrine','Each adrenal gland sits above a kidney. Its outer cortex produces steroid hormones and its inner medulla releases catecholamines.','Cortisol and aldosterone come from different zones of the cortex. The medulla releases epinephrine and norepinephrine.'],
Eyes:['Sensory','Light entering each eye is focused on the retina. The optic nerves carry visual signals to the brain.','Photoreceptors convert light into signals. Rods are sensitive to dim light, while cones support color vision and fine detail.'],
Ureters:['Urinary','These paired muscular tubes move urine from the kidneys to the bladder by peristalsis.','Urine collects in each renal pelvis before entering its ureter. Each ureter travels behind the peritoneum and enters the bladder obliquely.'],
Diaphragm:['Respiratory','This dome-shaped muscle separates the chest from the abdomen. When it contracts, it flattens and draws air into the lungs.','The right dome usually sits higher because of the liver. The central tendon receives fibers from the sternum, ribs and lumbar spine.'],
Appendix:['Digestive','The appendix is a narrow, blind-ended tube attached to the cecum near the beginning of the large intestine.','Its wall contains lymphoid tissue. The tip can lie in several positions, often behind the cecum.'],
Heart:['Circulatory','A muscular pump that sends blood to the lungs for oxygen and then delivers it to the rest of the body.','Blood from the body enters the right atrium, passes through the tricuspid valve and fills the right ventricle. The pulmonary valve opens as the ventricle pushes blood toward the lungs.','Oxygen-rich blood returns to the left atrium, flows through the mitral valve and enters the left ventricle. Its thick wall generates the pressure to drive blood through the aortic valve into the aorta.','Isolate the heart and move the coronal section through it. The four cavities are simplified. The cut shows the walls and cavities. Valve leaflets are omitted.'],
Lungs:['Respiratory','The lungs bring oxygen into the blood and release carbon dioxide with each breath.','The right lung has three lobes. The left has two and a notch that makes space for the heart. When facing the body, its right side is on your left.','As the diaphragm contracts and moves down, chest volume increases and air flows in. In tiny air sacs called alveoli, oxygen diffuses into nearby capillaries as carbon dioxide moves the other way.','Watch the lung bases descend during inhalation. Try increasing breathing rate in Simulations.'],
Brain:['Nervous','The brain integrates sensory signals, directs movement and supports memory, language and thought.','Folds called gyri and grooves called sulci increase the area of the cerebral cortex. This model illustrates folding schematically.','Rotate behind the brain to find the smaller cerebellum below the cerebrum. It helps coordinate movement and balance.'],
Airways:['Respiratory','The trachea conducts air into two main bronchi. The right bronchus is typically shorter, wider and more vertical.','C-shaped rings of cartilage keep the trachea open. The bronchi divide into smaller airways that lead to the gas-exchanging regions.'],
Liver:['Digestive','The liver processes nutrients, makes bile and helps remove harmful substances from the blood.','Most of the liver lies under the right side of the diaphragm. Blood rich in absorbed nutrients reaches it through the hepatic portal vein.','The liver makes bile, while the nearby gallbladder stores and concentrates it.'],
Gallbladder:['Digestive','This small sac beneath the liver stores and concentrates bile.','During digestion, bile moves into the duodenum. Bile salts help disperse fats into smaller droplets, making them more accessible to enzymes.'],
Stomach:['Digestive','The stomach churns swallowed food and mixes it with acid and enzymes that begin protein digestion.','The upper stomach receives food through the esophagus. The pyloric sphincter regulates the release of the mixture into the duodenum.'],
Esophagus:['Digestive','Waves of muscle contraction move swallowed food from the throat to the stomach.','This coordinated movement is called peristalsis. Follow the esophagus down behind the trachea to the upper end of the stomach.'],
Spleen:['Lymphatic','The spleen filters blood, removes aging red blood cells and helps the immune system respond to infection.','Look behind the stomach on the body’s left. The spleen contains red pulp that filters blood and white pulp rich in immune cells.'],
Pancreas:['Digestive','The pancreas releases digestive enzymes into the small intestine and hormones into the bloodstream.','Insulin and glucagon help regulate blood glucose. The head lies next to the duodenum and the tail extends toward the spleen.'],
Kidneys:['Urinary','Two kidneys filter the blood, balance water and salts, and produce urine.','Each kidney contains microscopic filtering units called nephrons. Useful water and solutes return to blood as fluid travels through the tubules.','Rotate to the back to see how the kidneys sit on either side of the spine. Urine travels through the ureters to the bladder.'],
Bladder:['Urinary','This hollow muscular organ stores urine until it leaves the body through the urethra.','The bladder receives urine from two ureters. Its wall stretches during filling and contracts during urination.'],
'Small intestine':['Digestive','Most nutrient absorption takes place along this coiled tube between the stomach and large intestine.','The duodenum receives bile and pancreatic secretions. The jejunum and ileum continue digestion and absorption. Tiny villi greatly increase the area available for absorption.'],
Colon:['Digestive','The colon absorbs water and electrolytes as the contents of the large intestine become stool.','Trace the ascending colon on the body’s right, the transverse segment across the abdomen and the descending segment on the left. The sigmoid colon leads to the rectum.'],
Arteries:['Circulatory','Arteries carry blood away from the heart. The aorta distributes blood from the left ventricle to the body.','The red paths show oxygen-rich systemic blood. The pulmonary arteries carry oxygen-poor blood from the right ventricle to the lungs.','The light pulses indicate direction. Their speed and spacing are illustrative.'],
Veins:['Circulatory','Veins return blood to the heart. The venae cavae empty into the right atrium.','The blue paths represent oxygen-poor systemic blood. Blood itself is dark red. Pulmonary veins carry oxygen-rich blood to the left atrium.'],
Nerves:['Nervous','Peripheral nerves carry sensory signals toward the central nervous system and motor commands to muscles.','Spinal nerves exit at different levels of the vertebral column. Interconnected networks called plexuses distribute fibers into the limbs.'],
'Spinal cord':['Nervous','The spinal cord carries messages between the body and brain and coordinates many reflexes.','The spinal cord ends near the top of the lumbar spine in most adults. Nerve roots continue below it in a bundle called the cauda equina.'],
Body:['Body surface','This translucent outline shows how internal structures relate to the contours of the body.','The skin forms a protective barrier and senses touch and temperature. This outline represents the outer contour only.'],
}
const facts={
Skull:'The cranium protects the brain. Facial bones support the eye sockets and jaws. The mandible moves when you chew.',
Spine:'The vertebral column supports the trunk and protects the spinal cord. Its mobile portion has seven cervical, twelve thoracic and five lumbar vertebrae.',
Ribs:'Twelve pairs of ribs form a flexible cage around the chest. The lowest two pairs have no anterior attachment to the sternum.',
'Shoulder girdle':'Each clavicle and scapula links the upper limb to the trunk. The shallow shoulder socket allows a wide range of motion.',
Pelvis:'The hip bones join the sacrum to form a ring. It transfers the weight of the trunk to the femurs and protects pelvic organs.',
Humerus:'The long bone of the upper arm meets the scapula at the shoulder and the radius and ulna at the elbow. The capitulum meets the radius and the trochlea meets the ulna.',
Forearm:'The radius lies on the thumb side of the forearm in anatomical position. It crosses over the ulna when the palm turns down.',
Hands:'Carpals form the wrist, metacarpals support the palm and phalanges form the digits. The thumb has two phalanges.',
Femur:'The thigh bone transfers body weight between hip and knee. Its rounded head fits into the socket of the pelvis.',
'Lower leg':'The larger tibia bears most of the load below the knee. The slender fibula helps stabilize the ankle. The patella protects the front of the knee.',
Feet:'The heel bone and other tarsals help support the arches of the foot. Metatarsals connect the midfoot to the toes.',
Pectorals:'Pectoralis major draws the arm toward the body and rotates it inward. Its fibers converge toward the upper arm.',
Abdominals:'Rectus abdominis flexes the trunk. Its paired columns run between the pubic region and the lower chest.',
Obliques:'The obliques rotate and bend the trunk and help compress abdominal contents during forced exhalation. When you turn to the left, the right external oblique works with the left internal oblique.',
'Facial muscles':'Muscles around the eyes and forehead help create facial expressions. The masseter on the side of the jaw closes the mouth.',
'Neck muscles':'The paired sternocleidomastoids help flex the neck. Acting alone, each can rotate the face to the opposite side.',
'Back muscles':'Superficial muscles move the shoulders and arms. Deeper groups support the spine, extend the trunk and maintain posture.',
Deltoids:'These muscles cover the shoulders. Their middle fibers raise the arms out to the sides.',
Biceps:'Biceps brachii bends the elbow and turns the palm upward. Its two heads originate on the scapula.',
Triceps:'The triceps runs along the back of the upper arm. It straightens the elbow when you push.',
'Forearm muscles':'Groups of flexors and extensors control the wrist and fingers. Their long tendons cross the wrist into the hand.',
'Gluteal muscles':'Gluteus maximus helps extend the hip when rising from a chair. Other gluteal muscles stabilize the pelvis during walking.',
Quadriceps:'Four muscles at the front of each thigh straighten the knee. One also helps flex the hip.',
Hamstrings:'The muscles at the back of the thigh bend the knee. Most also extend the hip.',
'Calf muscles':'Gastrocnemius and soleus pull through the Achilles tendon to lift the heel during walking. Pointing the foot down at the ankle is called plantar flexion.',
'Shin muscles':'Tibialis anterior lifts the front of the foot, helping the toes clear the ground during a step. Lifting the foot toward the shin is called dorsiflexion.'
}
for(let [id,t] of Object.entries(facts))content[id]=[systems.Skeletal.includes(id)?'Skeletal':'Muscular',...t.split(/(?<=\.) /)]
export const aliases={Ribs:'rib cage sternum thorax',Heart:'cardiac aorta atrium valves ventricles',Airways:'trachea bronchi windpipe',Nerves:'peripheral',Spine:'vertebrae back',Forearm:'radius ulna',Brain:'cerebrum cerebellum cortex','Lower leg':'tibia fibula patella knee',Colon:'large intestine rectum',Kidneys:'ureters renal',Arteries:'aorta',Veins:'vena cava','Shoulder girdle':'scapula clavicle',Hands:'finger wrist',Skull:'mandible jaw',Body:'skin surface'}
