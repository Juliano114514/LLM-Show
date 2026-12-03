package fl.ik.physics.pff
{
   import flash.geom.Point;
   
   internal class SliderConstraint extends PinConstraint
   {
      
      public function SliderConstraint(param1:PffJoint, param2:Point)
      {
         super(param1,param2);
         m_isJoint = true;
         m_normal = param2.clone();
         m_joint = param1;
         setTOC(0);
         setCollisionPoint(param1.getWorldPointA());
         setBodyA(param1.getBodyA());
         setBodyB(param1.getBodyB());
      }
      
      override public function updateVelocities() : void
      {
         var _loc1_:Slider = Slider(getJoint());
         var _loc2_:Point = m_bodyA.getVelocityAtPoint(_loc1_.getWorldPointA());
         if(m_bodyB != null)
         {
            _loc2_ = _loc2_.subtract(m_bodyB.getVelocityAtPoint(_loc1_.getWorldPointB()));
         }
         m_currentVel = PffUtils.dot(_loc2_,m_normal);
         var _loc3_:Point = m_joint.getWorldPointA();
         var _loc4_:Point = m_joint.getWorldPointB();
         var _loc5_:Number = m_bodyA.getWorld().getStepSize();
         var _loc6_:Point = _loc4_.subtract(_loc3_);
         m_targetVel = PffUtils.dot(_loc6_,m_normal) / _loc5_;
      }
      
      override public function getJointError() : Number
      {
         var _loc1_:Number = 0;
         var _loc2_:Point = m_joint.getWorldPointA();
         var _loc3_:Point = m_joint.getWorldPointB();
         var _loc4_:Point = _loc2_.subtract(_loc3_);
         var _loc5_:Number = _loc4_.length;
         if(PffUtils.FPSign(_loc5_) != 0)
         {
            _loc1_ = PffUtils.dot(_loc4_,m_normal) / _loc5_;
         }
         return _loc1_;
      }
   }
}

