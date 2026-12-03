package drag
{
   import data.PoseData;
   import data.SpaceTransform;
   import flash.display.Sprite;
   import nudeModel.SkinManager;
   
   public class DragManagerSimple
   {
      
      private var rootPoseM:SpaceTransform = new SpaceTransform("0","56.9","0");
      
      private var rootPoseF:SpaceTransform = new SpaceTransform("0","47.5","0");
      
      private var skinListM:Array = ["Buttocks","ikNode_141","ikNode_142","MoveAbdomen1_2_3","ikNode_143","MoveChest1_2","ikNode_144","MoveNeck","MoveHead1_2","ikNode_145","MoveArmRightUp","MoveArmRightDown","MoveHandRight","ikNode_156","MoveArmLeftUp","MoveArmLeftDown","MoveHandLeft","ikNode_155","MoveLegRightUp","MoveLegRightDown","MoveFootRight","ikNode_160","MoveLegLeftUp","MoveLegLeftDown","MoveFootLeft","ikNode_159"];
      
      private var skinListF:Array = ["Buttocks","MoveLegRightUp","MoveLegRightDown","MoveFootRight","ikNode_159","MoveLegLeftUp","MoveLegLeftDown","MoveFootLeft","ikNode_160","ikNode_139","ikNode_140","MoveAbdomen1_2_3","ikNode_142","MoveChest1_2","ikNode_144","MoveNeck","MoveHead1_2","ikNode_147","MoveArmRightUp","MoveArmRightDown","MoveHandRight","ikNode_155","MoveArmLeftUp","MoveArmLeftDown","MoveHandLeft","ikNode_156"];
      
      private var rootPose:SpaceTransform;
      
      private var skinList:Array;
      
      private var _skinManager:SkinManager;
      
      public function DragManagerSimple(param1:Boolean, param2:SkinManager)
      {
         super();
         if(param1)
         {
            this.rootPose = this.rootPoseM;
            this.skinList = this.skinListM;
         }
         else
         {
            this.rootPose = this.rootPoseF;
            this.skinList = this.skinListF;
         }
         this._skinManager = param2;
      }
      
      public function destroy() : void
      {
         this.disableDrag();
      }
      
      public function disableDrag() : void
      {
      }
      
      public function importPose(param1:PoseData) : void
      {
         var _loc3_:String = null;
         var _loc4_:SpaceTransform = null;
         var _loc5_:SpaceTransform = null;
         var _loc6_:Sprite = null;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         param1.xyaList.unshift(this.rootPose);
         var _loc2_:Array = param1.xyaList;
         var _loc9_:int = Math.min(_loc2_.length,26);
         var _loc10_:int = 0;
         while(_loc10_ < _loc9_)
         {
            _loc3_ = this.skinList[_loc10_];
            _loc6_ = null;
            _loc8_ = 0;
            if(_loc3_.indexOf("Head") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.HEAD_SKIN);
               _loc8_ = 180;
            }
            else if(_loc3_.indexOf("ArmLeftDown") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.ARM_LEFT_DOWN_SKIN);
               _loc8_ = -30;
            }
            else if(_loc3_.indexOf("HandLeft") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.HAND_LEFT_SKIN);
               _loc8_ = -30;
            }
            else if(_loc3_.indexOf("ArmLeftUp") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.ARM_LEFT_UP_SKIN);
               _loc8_ = -30;
            }
            else if(_loc3_.indexOf("ArmRightDown") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.ARM_RIGHT_DOWN_SKIN);
               _loc8_ = 30;
            }
            else if(_loc3_.indexOf("HandRight") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.HAND_RIGHT_SKIN);
               _loc8_ = 30;
            }
            else if(_loc3_.indexOf("ArmRightUp") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.ARM_RIGHT_UP_SKIN);
               _loc8_ = 30;
            }
            else if(_loc3_.indexOf("LegRightUp") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.LEG_RIGHT_UP_SKIN);
               _loc8_ = -4;
            }
            else if(_loc3_.indexOf("LegRightDown") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.LEG_RIGHT_DOWN_SKIN);
            }
            else if(_loc3_.indexOf("FootRight") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.FOOT_RIGHT_SKIN);
            }
            else if(_loc3_.indexOf("LegLeftUp") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.LEG_LEFT_UP_SKIN);
               _loc8_ = 4;
            }
            else if(_loc3_.indexOf("LegLeftDown") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.LEG_LEFT_DOWN_SKIN);
            }
            else if(_loc3_.indexOf("FootLeft") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.FOOT_LEFT_SKIN);
            }
            else if(_loc3_.indexOf("Neck") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.NECK_SKIN);
               _loc8_ = 180;
            }
            else if(_loc3_.indexOf("Chest") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.CHEST_SKIN);
               _loc8_ = 180;
            }
            else if(_loc3_.indexOf("Abdomen") >= 0)
            {
               _loc6_ = this._skinManager.getSkin(SkinManager.ABDOMEN_SKIN);
               _loc8_ = 180;
            }
            if(_loc6_)
            {
               _loc4_ = _loc2_[_loc10_];
               _loc5_ = _loc2_[_loc10_ + 1];
               _loc7_ = -Math.atan2(_loc5_.x - _loc4_.x,_loc5_.y - _loc4_.y) * 180 / Math.PI;
               _loc6_.rotation = _loc7_ + _loc8_;
               _loc6_.x = _loc4_.x;
               _loc6_.y = _loc4_.y;
            }
            _loc10_++;
         }
      }
   }
}

