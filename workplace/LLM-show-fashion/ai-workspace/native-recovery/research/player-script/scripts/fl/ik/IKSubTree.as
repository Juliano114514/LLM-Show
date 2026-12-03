package fl.ik
{
   import flash.display.DisplayObjectContainer;
   import flash.geom.Point;
   
   public class IKSubTree
   {
      
      private var m_treeName:String;
      
      private var m_rootNode:IKJoint = null;
      
      protected var m_springsEnabled:Boolean = false;
      
      public function IKSubTree()
      {
         super();
      }
      
      public function attachElements(param1:DisplayObjectContainer) : *
      {
         this.throwAssert("attachElements");
      }
      
      public function getName() : String
      {
         return this.m_treeName;
      }
      
      public function setName(param1:String) : void
      {
         this.m_treeName = param1;
      }
      
      public function getSpringsEnabled() : Boolean
      {
         return this.m_springsEnabled;
      }
      
      public function setSpringsEnabled(param1:Boolean) : void
      {
         this.m_springsEnabled = param1;
      }
      
      public function getRootJoint() : IKJoint
      {
         return this.m_rootNode;
      }
      
      public function setRootNode(param1:IKJoint) : void
      {
         this.m_rootNode = param1;
      }
      
      public function getRootBone() : IKBone
      {
         var _loc1_:IKBone = null;
         var _loc2_:IKJoint = this.getRootJoint();
         if(_loc2_ != null)
         {
            _loc1_ = _loc2_.getBone();
         }
         return _loc1_;
      }
      
      public function getType() : String
      {
         this.throwAssert("getType");
         return "";
      }
      
      public function enumNodes(param1:Object) : void
      {
         if(this.m_rootNode != null)
         {
            this.m_rootNode.enumNodes(param1);
         }
      }
      
      public function findJointForInstance(param1:Object, param2:Point = null) : IKJoint
      {
         this.throwAssert("findJointForInstance");
         return null;
      }
      
      public function print() : void
      {
         var root:IKBone = null;
         IKUtils.print("print IKSubTree: " + this.getName());
         IKUtils.incTraceIndent();
         try
         {
            root = this.getRootBone();
            if(root != null)
            {
               this.printSubTree(root);
            }
         }
         catch(e:Error)
         {
            IKUtils.error("exception occurred in IKUtils::printTree " + e.message);
         }
         IKUtils.decTraceIndent();
         IKUtils.print("end-of-tree");
      }
      
      private function printSubTree(param1:IKBone) : *
      {
         var tailNode:IKJoint = null;
         var nChildren:int = 0;
         var i:int = 0;
         var child:IKJoint = null;
         var childBone:IKBone = null;
         var bone:IKBone = param1;
         bone.print();
         IKUtils.incTraceIndent();
         try
         {
            tailNode = bone.getTailJoint();
            if(tailNode != null)
            {
               nChildren = tailNode.childCount();
               i = 0;
               while(i < nChildren)
               {
                  child = tailNode.getChildAt(i);
                  childBone = child.getBone();
                  this.printSubTree(childBone);
                  i++;
               }
            }
         }
         catch(e:Error)
         {
            IKUtils.error("exception occurred in IKUtils::printTree: " + e.message);
         }
         IKUtils.decTraceIndent();
      }
      
      public function draw() : void
      {
         this.throwAssert("subTree:Draw must be overridden by the sub class");
      }
      
      private function throwAssert(param1:String) : *
      {
         IKUtils.ASSERT(false,"IKSubTree::" + param1 + " must be overridden by sub class");
      }
   }
}

