package fl.ik.physics
{
   import flash.geom.Point;
   
   public class Joint
   {
      
      public static const kJointTypePin:int = 0;
      
      public static const kJointTypeSlider:int = 1;
      
      private var m_id:*;
      
      private var m_world:World;
      
      private var m_pffLib:*;
      
      public function Joint()
      {
         super();
         this.m_world = null;
         this.m_pffLib = null;
         this.m_id = null;
      }
      
      internal function create(param1:int, param2:World, param3:PhysObj, param4:Point, param5:PhysObj, param6:Point) : void
      {
         this.m_world = param2;
         this.m_pffLib = param2.getPFFLib();
         var _loc7_:* = param5 == null ? 0 : param5.getID();
         this.m_id = this.m_pffLib.addJoint(param1,param2.getID(),param3.getID(),param4.x,param4.y,_loc7_,param6.x,param6.y);
      }
      
      public function getID() : *
      {
         return this.m_id;
      }
      
      public function getObject(param1:int) : PhysObj
      {
         var _loc2_:PhysObj = null;
         var _loc3_:Array = this.m_pffLib.getJointBodies(this.m_id);
         if(param1 == 0)
         {
            _loc2_ = this.m_world.getObjectFromID(_loc3_[0]);
         }
         else if(param1 == 1)
         {
            _loc2_ = this.m_world.getObjectFromID(_loc3_[3]);
         }
         return _loc2_;
      }
      
      public function getPosition(param1:int) : Point
      {
         var _loc2_:PhysObj = this.getObject(param1);
         var _loc3_:* = _loc2_ == null ? null : _loc2_.getID();
         var _loc4_:Array = this.m_pffLib.getJointPos(this.m_id,_loc3_);
         return new Point(_loc4_[0],_loc4_[1]);
      }
      
      public function setAxis(param1:String) : *
      {
         if(param1 == "x")
         {
            this.m_pffLib.setSliderAxis(this.m_id,0);
         }
         else
         {
            this.m_pffLib.setSliderAxis(this.m_id,1);
         }
      }
      
      public function enableSpring(param1:Boolean) : void
      {
         this.m_pffLib.enableJointSpring(this.m_id,param1);
      }
      
      public function springEnabled() : Boolean
      {
         return this.m_pffLib.pff_JointHasSpring(this.m_id);
      }
      
      public function getSpringStrength() : Number
      {
         return this.m_pffLib.getJointSpringStrength(this.m_id);
      }
      
      public function setSpringStrength(param1:Number) : void
      {
         this.m_pffLib.setJointSpringStrength(this.m_id,param1);
      }
      
      public function getSpringDamping() : Number
      {
         return this.m_pffLib.getJointSpringDamping(this.m_id);
      }
      
      public function setSpringDamping(param1:Number) : void
      {
         this.m_pffLib.setJointSpringDamping(this.m_id,param1);
      }
      
      public function setSpringDefaultValue(param1:Number) : void
      {
         this.m_pffLib.setJointSpringDefaultValue(this.m_id,param1);
      }
      
      public function getSpringDefaultValue() : Number
      {
         return this.m_pffLib.getJointSpringDefaultValue(this.m_id);
      }
      
      public function limitsEnabled() : Boolean
      {
         return this.m_pffLib.jointHasLimits(this.m_id);
      }
      
      public function enableLimits(param1:Boolean) : void
      {
         this.m_pffLib.enableJointLimits(this.m_id,param1);
      }
      
      public function getLimits(param1:uint) : Array
      {
         return this.m_pffLib.getJointLimits(this.m_id);
      }
      
      public function setLimits(param1:Number, param2:Number) : void
      {
         this.m_pffLib.setJointLimits(this.m_id,param1,param2);
      }
   }
}

