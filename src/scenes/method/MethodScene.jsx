import { useSceneView } from '../CameraRig';
import StageDesign, { views as v1 } from './StageDesign';
import StageData, { views as v2 } from './StageData';
import StagePre, { views as v3 } from './StagePre';
import StageCnn, { views as v4 } from './StageCnn';
import StageTrain, { views as v5 } from './StageTrain';
import StageDeploy, { views as v6 } from './StageDeploy';
import StageEval, { views as v7 } from './StageEval';

const STAGES = { 1: [StageDesign, v1], 2: [StageData, v2], 3: [StagePre, v3], 4: [StageCnn, v4], 5: [StageTrain, v5], 6: [StageDeploy, v6], 7: [StageEval, v7] };

export default function MethodScene({ stageId, step }) {
  const [Stage, views] = STAGES[stageId] || STAGES[1];
  useSceneView(views[Math.min(step, views.length - 1)]);
  return <Stage step={step} />;
}
