package fl.ik.physics.pff
{
   internal class JointConstraint extends Constraint
   {
      
      protected var m_joint:PffJoint = null;
      
      public function JointConstraint(param1:PffJoint = null)
      {
         super();
         this.m_joint = param1;
         m_isJoint = true;
      }
      
      public function getJoint() : PffJoint
      {
         return this.m_joint;
      }
      
      public function setJoint(param1:PffJoint) : void
      {
         this.m_joint = param1;
      }
      
      override public function updateVelocities() : void
      {
      }
      
      public function getJointError() : Number
      {
         return 0;
      }
   }
}

