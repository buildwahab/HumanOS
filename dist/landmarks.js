// Positions are in the local coordinates of the original mesh.
export const landmarks={
 Heart:[
 ['Aorta',1.6,135.6,3,-1,'The main artery leaving the left ventricle arches above the heart and continues down through the chest.'],
 ['Pulmonary trunk',1.94,131.8,5.6,1,'This vessel leaves the right ventricle and divides into right and left pulmonary arteries.'],
 ['Superior vena cava',-2.52,134,2.8,-1,'Blood from the head, upper limbs and upper chest returns to the right atrium here.'],
 ['Right atrium',-3.28,128.46,5,-1,'This chamber receives systemic venous blood. It empties into the right ventricle through the tricuspid valve.'],
 ['Right ventricle',.73,125.61,8.84,-1,'Most of the front surface belongs to this chamber. It pumps blood into the low-pressure pulmonary circulation.'],
 ['Left ventricle',5.52,124.39,6.89,1,'The thick-walled left ventricle pumps into the systemic circulation and forms the apex.'],
 ['Apex',5.36,120.58,4.54,1,'The pointed end of the heart is formed by the left ventricle.'],
 ['Left atrium',2.93,130.1,-1.2,1,'The left atrium receives blood from the lungs and lies behind the other chambers, just in front of the esophagus.',1],
 ['Pulmonary veins',-4.71,130.3,-.52,-1,'The pulmonary veins return oxygenated blood to the left atrium.',1]
 ],
 Brain:[
 ['Frontal lobe',2.64,172.6,5.77,1,'The frontal lobe supports planning and voluntary movement.'],
 ['Temporal lobe',-5.67,168.75,2,-1,'Parts of the temporal lobe process sound, language and memory.'],
 ['Longitudinal fissure',0,175.51,3,-1,'This deep groove separates the left and right cerebral hemispheres.'],
 ['Brainstem',0,162,-2,1,'The midbrain, pons and medulla form a connection between the cerebrum and spinal cord.'],
 ['Cerebellum',-2.5,165,-8,-1,'The cerebellum helps coordinate movement, timing and balance.',1],
 ['Occipital lobe',3.1,169,-8,1,'The back of the cerebral hemispheres contains the primary visual cortex.',1],
 ['Parietal lobe',-3.2,174.6,-5,-1,'The parietal lobe integrates touch and spatial information.',1]],
 Lungs:[
 ['Right upper lobe',-6.52,136.76,5,-1,'This lobe sits above the horizontal fissure.'],
 ['Right middle lobe',-9.24,126.87,8.33,-1,'This lobe sits between the horizontal and oblique fissures.'],
 ['Right lower lobe',-10.27,119.95,3.35,-1,'Most of the lower lobe lies toward the back. Rotate the lung to see its extent.'],
 ['Left upper lobe',7.31,135.5,6,1,'The lingula is part of this lobe.'],
 ['Cardiac notch',6.1,126.36,6,1,'This indentation along the left lung’s anterior border leaves room for the heart.'],
 ['Left lower lobe',9.6,120.55,3.07,1,'The oblique fissure separates this lobe from the upper lobe.']],
 Airways:[['Trachea',0,145.74,.95,-1,'C-shaped cartilage rings help prevent collapse.'],['Carina',0,135.2,-.31,1,'The ridge inside the airway where it divides into the main bronchi.'],['Right bronchus',-2.95,132.62,-.4,-1,'The shorter, wider and more vertical main bronchus.'],['Left bronchus',3.51,132.92,-.4,1,'This main bronchus travels beneath the aortic arch.']],
 Stomach:[['Fundus',8.43,118.24,2,1,'The upper dome of the stomach.'],['Body',7.62,113,6.38,1,'The largest region mixes food with gastric secretions.'],['Pyloric region',.39,110.25,4.53,-1,'The outlet controls passage of food into the duodenum.'],['Lesser curvature',4.27,112.82,2.87,-1,'The shorter, concave border of the stomach.']],
 Liver:[['Right lobe',-8.85,115.83,8.02,-1,'The larger anatomical lobe occupies most of the right upper abdomen.'],['Left lobe',4.93,117.48,7.4,1,'This thinner lobe extends over the stomach.'],['Inferior border',-6.2,110.9,4.17,-1,'The lower margin separates the front surface from the visceral surface.']],
 Kidneys:[['Right kidney',-6.9,111.04,-2.77,-1,'The liver above the right kidney usually places it slightly lower.'],['Left kidney',7.22,113.74,-2.67,1,'This kidney is close to the spleen and pancreatic tail.'],['Renal hilum',4.97,113.43,-4.52,1,'The medial depression where vessels and the renal pelvis enter or leave.']],
 Colon:[['Ascending colon',-10.29,101,5.6,-1,'The colon ascends the right side of the abdomen.'],['Transverse colon',.19,108,9.31,-1,'The colon crosses toward the left side below the stomach.'],['Descending colon',10.34,103.9,5.76,1,'This segment runs down the left side.'],['Sigmoid colon',4.55,93.21,2.35,1,'An S-shaped segment leads to the rectum.']],
 Spine:[['Cervical',0,151,-1,1,'Seven vertebrae support the head and allow neck movement.'],['Thoracic',0,130,-4,-1,'Twelve vertebrae have attachments to ribs.'],['Lumbar',0,104,-2,1,'Five larger vertebrae support much of the weight of the trunk.']],
 Ribs:[['Sternum',0,135,11,-1,'The breastbone forms the midline of the front of the chest.'],['Costal cartilage',4.29,129.04,10,1,'Flexible cartilage links the bony ribs toward the front.'],['Floating ribs',-11.4,114.3,0,-1,'The final two pairs have free anterior ends.']],
 Thyroid:[['Right lobe',-1.99,150.3,2.2,-1,'One of two lobes on either side of the trachea.'],['Isthmus',0,149,2.51,1,'A narrow band of tissue connects the lobes in front of the trachea.']],
 Pancreas:[['Head',-2.74,108.92,1.85,-1,'The duodenum curves around the pancreatic head.'],['Body',2.84,110.75,.79,-1,'The body runs across the posterior abdomen behind the stomach.'],['Tail',8.81,112.38,-2,1,'The narrow tail approaches the splenic hilum.']]
}
export const offsets={Heart:[-12,1,15],Lungs:[2,10,-7],Airways:[-12,7,-12],Brain:[6,7,0],Eyes:[16,5,9],Thyroid:[20,5,11],Liver:[-18,-1,7],Stomach:[14,1,14],Gallbladder:[-12,-5,17],Pancreas:[11,-6,-3],Spleen:[20,5,-9],'Small intestine':[0,-7,18],Colon:[0,-10,0],Kidneys:[0,-1,-16],Ureters:[0,-4,-16],Bladder:[0,-17,1],Esophagus:[-1,6,-18],Diaphragm:[2,5,-6],'Adrenal glands':[0,0,-16],Appendix:[-3,-12,0]}
