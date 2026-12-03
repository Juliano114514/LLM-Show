package fl.ik.physics.pff
{
   import flash.geom.Point;
   
   internal class PffAngularSpring extends PffObj
   {
      
      private var m_angle:Number = 0;
      
      private var m_strength:Number = 1;
      
      private var m_damping:Number = 0;
      
      internal var m_bodyA:RigidBody = null;
      
      internal var m_bodyB:RigidBody = null;
      
      public function PffAngularSpring(param1:RigidBody, param2:RigidBody, param3:Number, param4:Number, param5:Number)
      {
         super();
         this.m_angle = param3;
         this.m_bodyA = param1;
         this.m_bodyB = param2;
         this.m_strength = param4;
         this.m_damping = param5;
      }
      
      public function getAngle() : Number
      {
         return this.m_angle;
      }
      
      public function setAngle(param1:Number) : void
      {
         this.m_angle = param1;
      }
      
      public function setBodyA(param1:RigidBody) : void
      {
         this.m_bodyA = param1;
      }
      
      public function getBodyA() : RigidBody
      {
         return this.m_bodyA;
      }
      
      public function setBodyB(param1:RigidBody) : void
      {
         this.m_bodyB = param1;
      }
      
      public function getBodyB() : RigidBody
      {
         return this.m_bodyB;
      }
      
      public function getStrength() : Number
      {
         return this.m_strength;
      }
      
      public function setStrength(param1:Number) : void
      {
         this.m_strength = param1;
      }
      
      public function getDamping() : Number
      {
         return this.m_damping;
      }
      
      public function setDamping(param1:Number) : void
      {
         this.m_damping = param1;
      }
      
      public function removeFromBodies() : void
      {
         if(this.m_bodyA != null)
         {
            this.m_bodyA.removeAngularSpring(this);
            this.m_bodyA = null;
         }
         if(this.m_bodyB != null)
         {
            this.m_bodyB.removeAngularSpring(this);
            this.m_bodyB = null;
         }
      }
      
      public function getTorqueA() : Number
      {
         var _loc1_:Number = this.getAngle();
         var _loc2_:Point = new Point(Math.cos(_loc1_),Math.sin(_loc1_));
         if(this.getBodyB() != null)
         {
            _loc2_ = PffUtils.transformVec(this.getBodyB().getMatrix(),_loc2_);
         }
         var _loc3_:Point = PffUtils.transformVec(this.getBodyA().getMatrix(),new Point(1,0));
         var _loc4_:Number = PffUtils.cross(_loc3_,_loc2_);
         var _loc5_:Number = 0;
         if(this.m_bodyA != null)
         {
            _loc5_ += this.m_bodyA.getAngularVelocity();
         }
         if(this.m_bodyB != null)
         {
            _loc5_ -= this.m_bodyB.getAngularVelocity();
         }
         var _loc6_:Number = this.m_damping * _loc5_;
         _loc4_ -= _loc6_;
         return _loc4_ * this.m_strength;
      }
      
      public function getTorqueB() : Number
      {
         return -this.getTorqueA();
      }
   }
}

