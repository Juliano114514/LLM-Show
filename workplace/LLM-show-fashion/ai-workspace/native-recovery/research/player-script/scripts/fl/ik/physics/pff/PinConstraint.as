package fl.ik.physics.pff
{
   import flash.geom.Point;
   
   internal class PinConstraint extends JointConstraint
   {
      
      public function PinConstraint(param1:PffJoint, param2:Point)
      {
         super(param1);
         m_joint = param1;
         m_normal = param2.clone();
         setTOC(0);
         setCollisionPoint(param1.getWorldPointA());
         setBodyA(param1.getBodyA());
         setBodyB(param1.getBodyB());
      }
      
      override public function updateVelocities() : void
      {
         var _loc1_:Point = m_bodyA.getVelocityAtPoint(m_pt);
         if(m_bodyB != null)
         {
            _loc1_ = _loc1_.subtract(m_bodyB.getVelocityAtPoint(m_pt));
         }
         m_currentVel = PffUtils.dot(_loc1_,m_normal);
         var _loc2_:Point = m_joint.getWorldPointA();
         var _loc3_:Point = m_joint.getWorldPointB();
         var _loc4_:Number = m_bodyA.getWorld().getStepSize();
         var _loc5_:Point = _loc3_.subtract(_loc2_);
         m_targetVel = PffUtils.dot(_loc5_,m_normal) / _loc4_;
      }
      
      override public function getJointError() : Number
      {
         var _loc1_:Number = 0;
         var _loc2_:Point = m_joint.getWorldPointA();
         var _loc3_:Point = m_joint.getWorldPointB();
         return _loc2_.subtract(_loc3_).length;
      }
   }
}

