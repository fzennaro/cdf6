// OSM way maxspeed values projected to the sampled centreline, by distance
// from each leg's origin. Third column marks substituted values. Not RADN.
// Signals: position, direction, identifier, type, optional mounting.
export const routes=[
 {limits:[[0,40,1],[320,120],[3904,100],[4456,60]],
  signals:[[6437,1,'','distant'],[7175,1,'','entry'],[7490,-1,'','exit']]},
 {limits:[[0,40,1],[288,100],[568,90],[824,100],[3552,90],[3688,100],[8775,110],[18846,40,1]],signals:[]},
 {limits:[[0,40,1],[144,105],[6334,80,1],[8525,100],[8709,90],[9877,80],[10013,40]],
  signals:[[7306,1,'8C*','distant'],[8053,1,'8C','entry'],[8513,1,'2E**3','distant'],[8589,-1,'2D3','exit','right'],[8794,1,'2E3','intermediate'],[9179,1,'32AB**','distant'],[9410,-1,'32G','entry','bridge'],[9601,1,'32A','entry','bridge'],[9836,-1,'32G*','distant','bridge'],[10173,-1,'C2','exit','bridge']]}
]
