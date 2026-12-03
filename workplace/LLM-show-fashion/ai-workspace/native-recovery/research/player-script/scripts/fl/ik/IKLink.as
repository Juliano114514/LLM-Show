package fl.ik
{
   public class IKLink
   {
      
      private var m_headJoint:IKJoint = null;
      
      private var m_headIKNode:IKNode = null;
      
      private var m_tailIKNode:IKNode = null;
      
      private var m_bone:IKBone = null;
      
      public function IKLink()
      {
         super();
      }
      
      public function getBone() : IKBone
      {
         IKUtils.ASSERT(false,"IKLink::getBone not implemented");
         return null;
      }
      
      public function getHeadNode() : IKNode
      {
         return this.m_headIKNode;
      }
      
      public function getTailNode() : IKNode
      {
         return this.m_tailIKNode;
      }
   }
}

